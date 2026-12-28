"""Native factory host with the two standard PiCCL canvas rectangles removed."""
from contextlib import contextmanager
from assets import ROOT
from rgba import direct
BASE=ROOT/'evaluation/rendering'
HTML=(BASE/'render-host.html').read_text(encoding='utf8')
HOST=(BASE/'piccl/host.js').read_text(encoding='utf8')
@contextmanager
def open_piccl(browser, bundle, source):
    with browser.new_context(viewport={'width': 256, 'height': 256}, device_scale_factor=4,
                             offline=True, service_workers='block') as context:
        context.route('**/*', lambda route: route.abort())
        page = context.new_page()
        page.set_default_timeout(6500)
        page.set_content(HTML.replace("script-src 'unsafe-inline'", "script-src 'unsafe-inline' blob:"),
                         wait_until='load')
        page.evaluate("""async source => {
          const url = URL.createObjectURL(new Blob([source], {type:'text/javascript'}));
          try { window.BenchmarkPiCCL = await import(url); }
          finally { URL.revokeObjectURL(url); }
        }""", bundle.read_text(encoding='utf-8'))
        page.add_script_tag(content='window.BenchmarkFactory = (' + source + ');\n' + HOST)
        page.wait_for_function('typeof window.BenchmarkFactory === "function"')
        yield page
def picframe(page,rec):
 page.evaluate('input=>window.schedulePiccl(input)',rec)
 page.locator('#render:is([data-state="ok"], [data-state="error"])').wait_for(state='attached')
 e=page.evaluate("""()=>{
 const h=document.querySelector('#render')
 if(h.dataset.state==='error')return h.dataset.error || 'PiCCL error'
 const svg=h.querySelector(':scope>svg'),[library,defs,host]=svg.children
 if(defs.localName!=='defs'||library.localName!=='rect'||library.getAttribute('fill')!=='#fff'||library.hasAttribute('class')||host.localName!=='rect'||host.getAttribute('fill')!=='#ffffff'||host.getAttribute('width')!=='256'||host.getAttribute('height')!=='256'||!['width','height'].every((a,i)=>Math.abs(+library.getAttribute(a)-Number(svg.dataset.nativeView.split(/[,\s]+/)[i+2]))<1e-5))throw Error('Unverified PiCCL backing')
 library.remove();host.remove();return null
 }""")
 if e:raise ValueError(e)
 return direct(page)
