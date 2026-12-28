"""Offline Vue scoring entry point. Only run reviewed code in a disposable environment."""
from contextlib import contextmanager
from pathlib import Path
import argparse, json, hashlib, math, re, subprocess, sys, tempfile
import cv2
import numpy as np
from playwright.sync_api import sync_playwright, TimeoutError as BrowserTimeout
HERE=Path(__file__).resolve().parent
sys.path[:0]=[str(HERE/d) for d in ('rendering','scoring','sampling')]
from assets import ROOT, resolve
import policy as p
import native
from regenerate import draw
from materialize import public_value, records as frozen_draws

def load(name):
    return json.loads((ROOT/name).read_bytes())

def digest(data):
    return hashlib.sha256(data).hexdigest()

tasks=load('benchmark/tasks.json')
domains=load('benchmark/domains.json')
spec=load('evaluation/rendering/backings.json')
runtime=ROOT/'evaluation/rendering'
cv2.setNumThreads(1)

def aggregate(values):
    if not len(values) or not all(0<=v<=1 for v in values):
        raise ValueError('Expected nonempty losses in [0,1]')
    return math.log(math.fsum(math.exp(8*v) for v in values)/len(values))/8

def contract(n):
    raw=(ROOT/'benchmark'/'tasks'/n/'contract.json').read_bytes()
    if digest(raw)!=tasks[n]['contractSHA256']:raise ValueError('Changed contract: '+n)
    return json.loads(raw)

def to_public(n,record):
    return public_value(domains[n]['nested'],record)

def records(n):
    d=domains[n]
    values=frozen_draws(d)
    heldout=ROOT/'benchmark/heldout'/(n+'.json')
    if heldout.parent.exists() and load(heldout)!=[to_public(n,x) for x in values]:
        raise ValueError('Held-out file mismatch: '+n)
    return values

def reference(n,directory):
    t=tasks[n]
    path=runtime/t['bundle']
    if not path.is_file():raise FileNotFoundError('Run python scripts/setup.py --only runtime first')
    code=path.read_bytes()
    if digest(code)!=path.stem:raise ValueError('Changed bundle: '+n)
    return resolve(t,code.decode('utf8'),directory)

def compile_submission(path):
    with tempfile.TemporaryDirectory() as folder:
        inp=Path(folder)/'Submission.vue'
        src=path.read_text(encoding='utf-8-sig')
        inp.write_text(src,encoding='utf8')
        out=Path(folder)/'component.js'
        proc=subprocess.run(['node',str(runtime/'compile.mjs'),'submission',str(inp),str(out)],
                            capture_output=True,timeout=30)
        if proc.returncode:
            msg=proc.stderr.decode('utf8','replace')
            if 'ERR_MODULE_NOT_FOUND' in msg:raise RuntimeError('Install the Node dependencies first')
            raise ValueError(msg[:500])
        return src,out.read_text(encoding='utf8')

@contextmanager
def browser(channel):
    with sync_playwright() as pw, pw.chromium.launch(channel=None if channel=='chromium' else channel,
            args=['--disable-gpu','--disable-background-networking']) as driver:
        yield driver

@contextmanager
def page(driver,n,code,is_ref,scale=4,white=False):
    html=(runtime/'render-host.html').read_text(encoding='utf8')
    if is_ref and tasks[n]['inlineImages']:html=html.replace("img-src 'none'","img-src data:")
    host=(runtime/'render-host.js').read_text(encoding='utf8')
    if not is_ref and domains[n]['nested']:
        adapter=(runtime/'adapter.mjs').read_text(encoding='utf8').replace('export function','function')
        host=adapter+'\n'+host.replace('props: { record: data.record, options: data.options }','props: fromLegacy(data)')
    with driver.new_context(viewport={'width':256,'height':256},device_scale_factor=scale,offline=True,
                            service_workers='block',accept_downloads=False) as ctx:
        ctx.route('**/*',lambda route:route.abort())
        tab=ctx.new_page()
        tab.set_default_timeout(7000)
        tab.set_content(html)
        if not white:tab.add_style_tag(content='html, body, body > #render { background: transparent !important }')
        for script in ((runtime/'vue.global.prod.js').read_text(encoding='utf8'),code,host):
            tab.add_script_tag(content=script)
        yield tab

def mount(tab,data,is_ref):
    tab.evaluate('args => { window.scheduleRender(...args); }',[data,is_ref])
    tab.locator('#render:is([data-state="ok"], [data-state="error"])').wait_for(state='attached')
    host=tab.locator('#render')
    if host.get_attribute('data-state')=='error':
        raise ValueError(host.get_attribute('data-error'))

def preview(driver,n,directory=None):
    payload,js=reference(n,directory)
    with page(driver,n,js,True,1,True) as tab:
        mount(tab,{**payload,'record':domains[n]['published_record']},True)
        return tab.screenshot(animations='disabled')

def snap(tab):
    data=tab.screenshot(animations='disabled',omit_background=True,scale='device')
    raw=cv2.imdecode(np.frombuffer(data,np.uint8),cv2.IMREAD_UNCHANGED)
    if raw is None or raw.shape[:2]!=(1024,1024):raise RuntimeError('Unexpected render dimensions')
    return cv2.cvtColor(raw,cv2.COLOR_BGRA2RGBA if raw.shape[-1]==4 else cv2.COLOR_BGR2RGBA)

def ref_batch(driver,n,items,directory):
    payload,code=reference(n,directory)
    if n=='tensor-base-plane':code=p.tensor_code(code)
    out=[]
    with page(driver,n,code,True) as tab:
        for x in items:
            mount(tab,{**payload,'record':x},True)
            if n in p.EXTRA:
                event=tab.evaluate(p.EXTRACT,spec[n])
                if n not in ('temporal-cluster','tonal-harmony') and not event['removed']:
                    raise RuntimeError('Could not isolate reference backing: '+n)
            elif n!='tensor-base-plane' and n not in p.SEMANTIC:
                sample=tab.evaluate(p.JS)
                name=p.rule(n,sample)
                if name and not tab.evaluate(p.REMOVE,dict(rule=name,box=sample['hits'][0]['a'])):
                    raise RuntimeError('Could not remove reference background: '+n)
            a=snap(tab)
            out.append(a if n in p.EXTRA or n in p.SEMANTIC else p.foreground(a))
    return out

def probable(a):
    x,y,w,h=cv2.boundingRect(cv2.extractChannel(a,3))
    if min(w,h)<4:return False
    box=a[y:y+h,x:x+w]
    return box[1:-1,1:-1,3].min()==255 and (box[:,:,:3].min(axis=2)==255).any()

def pred_batch(driver,n,items,src,js,piccl=False):
    co=contract(n)
    opts=co.get('fixedOptions',co.get('options'))
    structural=n in p.EXTRA and (piccl or (n!='temporal-cluster' and bool(re.search(r'\brect\b',src,re.I))))
    raw={}; edits={}; signs=set(); errors={}
    for seq in ([('public',domains[n]['published_record'])],list(enumerate(items))):
        context=native.open_piccl(driver,runtime/'piccl/index.mjs',src) if piccl else page(driver,n,js,False)
        with context as tab:
            if piccl:tab.add_style_tag(content='html,body,#render,#render>svg{background:transparent!important}')
            for i,x in seq:
                try:
                    if piccl:
                        raw[i]=native.picframe(tab,dict(record=to_public(n,x),options=opts))
                    else:
                        mount(tab,dict(record=x,options=opts),False)
                        raw[i]=snap(tab)
                except (ValueError,BrowserTimeout) as exc:
                    errors[i]=str(exc)[:175]
                    continue
                if structural:
                    ev=tab.evaluate(p.EXTRACT,spec[n])
                    signs.add(str(ev['signature']))
                    if ev['removed']:edits[i]=snap(tab)
                elif n not in p.EXTRA and n not in p.SEMANTIC and (piccl or any(t in src.lower() for t in ('<rect','"rect"',"'rect'"))):
                    s=tab.evaluate(p.JS)
                    if p.rule('generated',s)=='viewBox' and tab.evaluate(p.REMOVE,dict(rule='viewBox',box=s['hits'][0]['a'])):
                        edits[i]=snap(tab)
    if structural:
        if n in p.PLATE and (len(signs)!=1 or len(raw)<2):edits={}
    elif len(edits)!=len(raw) or (not piccl and not any(probable(a) for a in raw.values())):edits={}
    result={}
    for i,a in raw.items():
        im=edits.get(i,a)
        result[i]=im if n in p.EXTRA or n in p.SEMANTIC else p.foreground(im)
    return result,errors

def evaluate(driver,n,path,count,directory=None,piccl=False):
    xs=records(n)[:count]
    try:
        if piccl:src,js=path.read_text(encoding='utf-8-sig'),None
        else:src,js=compile_submission(path)
    except ValueError as exc:
        return dict(task=n,count=count,score=1.,loss=[1.]*count,failed=list(range(count)),compile_error=str(exc))
    losses=[];failed=[]
    for start in range(0,count,16):
        batch=xs[start:start+16]
        ref=ref_batch(driver,n,batch,directory)
        try:pred,errors=pred_batch(driver,n,batch,src,js,piccl)
        except BrowserTimeout as exc:
            if not piccl or 'wait_for_function' not in str(exc):raise
            return dict(task=n,count=count,score=1.,loss=[1.]*count,failed=list(range(count)),factory_error=str(exc)[:150])
        for i,target in enumerate(ref):
            if i in errors:failed.append(start+i)
            losses.append(1. if i in errors else p.loss(target,pred[i]))
    return dict(task=n,count=count,score=aggregate(losses),loss=losses,failed=failed)

def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('task',help='Task ID from benchmark/tasks.json')
    cli.add_argument('--channel',default='msedge',choices=['msedge','chromium'])
    cli.add_argument('--papers',type=Path,help='Local directory containing the two optional PDFs named by digest')
    act=cli.add_mutually_exclusive_group(required=True)
    act.add_argument('--vue',type=Path,help='Score a trusted Vue SFC')
    act.add_argument('--piccl',type=Path,help='Score a trusted PiCCL JavaScript factory')
    act.add_argument('--example',type=Path,help='Write white-background example PNG')
    act.add_argument('--draws',action='store_true',help='Write all held-out inputs as JSON to stdout')
    act.add_argument('--reference',type=Path,help='Write transparent reference PNG for --index')
    cli.add_argument('--index',type=int,default=0)
    cli.add_argument('--count',type=int,default=128,help='Use 128 for the complete protocol. Short runs are diagnostics.')
    args=cli.parse_args();n=args.task
    if n not in tasks or not 0<=args.index<128 or not 1<=args.count<=128:
        cli.error('Unknown task, index outside 0..127, or count outside 1..128')
    if args.draws:
        print(json.dumps([to_public(n,x) for x in records(n)]));return
    with browser(args.channel) as driver:
        if args.vue or args.piccl:
            info=evaluate(driver,n,args.vue or args.piccl,args.count,args.papers,bool(args.piccl))
            print(json.dumps(dict(info,browser=driver.version),indent=2))
        elif args.example:
            args.example.write_bytes(preview(driver,n,args.papers))
        else:
            a=ref_batch(driver,n,[records(n)[args.index]],args.papers)[0]
            args.reference.write_bytes(cv2.imencode('.png',cv2.cvtColor(a,cv2.COLOR_RGBA2BGRA))[1].tobytes())
if __name__=='__main__':main()
