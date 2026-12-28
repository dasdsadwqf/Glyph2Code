"""Run with Python 3 and NumPy after installing the results pack. No model calls."""
from pathlib import Path
import numpy as np, json
root=Path(__file__).resolve().parent/'data'
out=root.parent/'generated'
if not (root/'measurements.npz').is_file():raise SystemExit('Run python scripts/setup.py --only results first')
out.mkdir(exist_ok=True)
d=np.load(root/'measurements.npz',allow_pickle=False)
models=['GLM-5.4','Kimi K3.1 Pro','Qwen3.8 Flash','Qwen4-35B-A3B']
arms=['Direct','DB','NoCodeGPT','Plan','Feedback','Repair','PiCCL']
x,f,p,g,u,old=(d[k] for k in ['loss','failed','public','groups','units','old'])
assert x.shape==f.shape==(571,4,7,128) and (x>=0).all() and (x<=1).all() and (x[f]==1).all()
assert (int(d['distinct'].sum()),int(d['seen'].sum()))==(65444,5671)
assert np.all(f[d['fixed']]) and (d['fixed'].sum()*128, f.sum(), (~f).sum())==(244736,354527,1691937)
benchmark=root.parents[1]/'benchmark'
scoring=json.loads((benchmark/'scoring.json').read_bytes())
assert set(d['task'])==set(json.loads((benchmark/'tasks.json').read_bytes()))
assert json.loads((benchmark/'sampling.json').read_bytes())['samples']==x.shape[-1]
assert scoring['failureLoss']==1 and scoring['metric']=='foreground-alpha-rgb-v1'
assert scoring['taskAggregation']=='log-mean-exp' and scoring['benchmarkAggregation']=='mean-of-tasks'
lam=scoring['lambda']
def score(v):return np.log(np.exp(lam*v).mean(-1))/lam
y=score(x)
ok=~f.any(-1)
match=ok&(p==0)
drift=match&(y>0)
over=match&(y>.1)
assert (int(ok.sum()),int(f.all(-1).sum()))==(13086,2677)
W=np.random.default_rng(18536).multinomial(317,np.full(317,1/317),10000).astype(float)[:,g]
allrows=np.ones(571,bool)
def reps(v,sel):
    return W[:,sel]@v[sel]/W[:,sel].sum(1)
def ci(v,sel=allrows):
    return (float(v[sel].mean()),*np.quantile(reps(v,sel),[.025,.975]).tolist())
def diff(a):return f'{a:+.4f}'
def cint(q):return '$['+diff(q[1])+', '+diff(q[2])+']$'
def pretty(q):return '$'+diff(q[0])+'$ ('+cint(q)+')'
def save(name,s):
    (out/(name+'.tex')).write_text(s.rstrip()+'\n','utf8')
cells=y.mean(0)
bars=[]; tr=[]; contrast=[]; rr=[]
for i,m in enumerate(models):
    for j,a in enumerate(arms):
        bars.append(r'\valuebar{%d}{%d}{0}{%.10f}{%d}{%.4f}'%(i,j,cells[i,j],ok[:,i,j].sum(),cells[i,j]))
    for j,b in [(4,0),(5,1)]:
        z=y[:,i,j]-y[:,i,b]
        joint=ok[:,i,j]&ok[:,i,b]
        q=ci(z);qq=ci(z,joint)
        contrast.append([m,arms[j],int(joint.sum()),q,qq])
        rr.append(' & '.join([m if j==4 else '',arms[j],'$'+diff(q[0])+'$',cint(q),str(joint.sum()),'$'+diff(qq[0])+'$',cint(qq)])+r'\\')
for j,a in enumerate(arms):
    if j==6:tr.append(r'\hline')
    tr.append(' & '.join([a,f'{ok[:,:,j].sum():,}',f'{cells[:,j].mean():.4f}',*[str(np.sum(q[:,:,j])) for q in (match,drift,over)]])+r'\\')
save('intervals',r'\newcommand{\RevisionRows}{%'+'\n'+'\n'.join(rr)+'\n}')
save('strategy-total',r'\newcommand{\TransferRows}{%'+'\n'+'\n'.join(tr)+'\n}')
save('bars','\n'.join(bars))
few=(u>0)&(u<=3);many=u>3
assert (sum(few),sum(many))==(137,133)
a=y[:,:,:6].mean((1,2))
gap=a[many].mean()-a[few].mean()
gapci=(gap,*np.quantile(reps(a,many)-reps(a,few),[.025,.975]).tolist())
def vue(z):return z[:,:,:6]
def valid(z):return int(vue(z).sum())
def tasks(z):return int(vue(z).any((1,2)).sum())
def pooled(k,j=0):return ci((y[:,:,k]-y[:,:,j]).mean(1))
def gapmodel(j):return ci(y[:,0,j]-y[:,1,j])
def order(z):return np.argsort(z.mean(0).flatten())
block=[]
for chunk in np.split(x,4,axis=-1):
    vals=score(chunk)
    assert (order(y)==order(vals)).all()
    block.append(float(np.abs((vals-y).mean(0)).max()))
r=np.abs(score(x[..., :64])-score(x[..., 64:]))
assert ((r>.01).sum(),(r>.10).sum())==(2622,112)
oldrank=order(old)
print('old switched',oldrank[oldrank!=order(y)],'new',order(y)[oldrank!=order(y)])
print('old mean',old.mean(),y.mean(), 'max block',block)
print('missing public on complete', (ok & np.isnan(p)).sum((0,1)))
print('exact/diverge',valid(match),valid(drift),valid(over),'gaps',gapci,'groups',vue(ok)[few].mean(),vue(ok)[many].mean(),vue(y)[many].mean((0,1))-vue(y)[few].mean((0,1)))
print('GLM minus Kimi', [pretty(gapmodel(i))for i in range(7)])
print('DB Plan Feedback',*[pretty(pooled(k)) for k in [1,3,4]])
print('rows',*rr,*tr,sep='\n')
vals=dict(nRaster='1024',densityAbs='0.0024',densityMax='0.0017',densityBig=132,densitySvg='0.0020',densityOther='0.0062',
    exactN=f'{valid(match):,}',lostN=valid(drift),overN=valid(over),smallN=valid(drift&(y<.01)),lostShare=f'{100*valid(drift)/valid(match):.1f}'+r'\%',
    matchedTasks=tasks(match),divergentTasks=tasks(drift),fewError=f'{a[few].mean():.4f}',manyError=f'{a[many].mean():.4f}',
    fewDone=f'{vue(ok)[few].mean()*100:.1f}'+r'\%',manyDone=f'{vue(ok)[many].mean()*100:.1f}'+r'\%',mappingGap=f'{gap:.4f}',mappingCI=cint(gapci),gapDirect=pretty(gapmodel(0)),gapRepair=pretty(gapmodel(5)),deltaDB=pretty(pooled(1)),deltaPlan=pretty(pooled(3)),deltaFeedback=pretty(pooled(4)))
save('values','\n'.join(r'\newcommand{'+chr(92)+k+'}{'+str(v)+'}' for k,v in vals.items()))
(out/'results.json').write_text(json.dumps(dict(models=models,strategies=arms,means=cells.tolist(),complete=ok.sum(0).tolist(),revisions=contrast,values=vals,max_block_abs=block),indent=2),'utf8')


if (root/'diagnostics.npz').exists():
    q=np.load(root/'diagnostics.npz',allow_pickle=False)
    tight=(np.maximum(y-q['low'],q['high']-y)<=.01)&~q['empty']
    assert (tight.sum(),(ok&tight).sum())==(4767,1978)
    assert (sum((d['seen']>0)),sum((d['seen']==128)))==(97,31)
    both=ok & (q['old_n']==q['old_success'])
    assert (((abs(y-old)>.10)&both).sum(),(abs(y-old)>.10).sum())==(1255,1314)
    assert ((oldrank!=order(y)).sum()==2) and list(oldrank[oldrank!=order(y)])==[10,7]
    assert (ok&np.isnan(p)).sum()==3
    v=x[list(d['task']).index('finger-voronoi'),0,5]
    assert (sum(v==1),sum(v==0),round(float(score(v)),4))==(29,99,.8146)
    print('Precision, diagnostic comparisons and Voronoi case verified.')

def compare(a,b):
    if isinstance(a,dict):
        assert a.keys()==b.keys()
        for k in a:compare(a[k],b[k])
    elif isinstance(a,list):
        assert len(a)==len(b)
        for x,y0 in zip(a,b):compare(x,y0)
    elif isinstance(a,float):np.testing.assert_allclose(a,b,rtol=0,atol=1e-12)
    else:assert a==b
compare(json.loads((root.parent/'results.json').read_bytes()),json.loads((out/'results.json').read_bytes()))
print('Verified all archived result fields. Tables and results are in experiments/generated/.')
