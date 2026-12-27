import numpy as np, cv2
from math import fsum
def exterior(im):
    """White canvas convention. Remove only solid pure-white pixels reachable from the border."""
    white=cv2.inRange(im,(255,255,255,255),(255,255,255,255))
    if not (white[0].any() or white[-1].any() or white[:,0].any() or white[:,-1].any()):
        return None
    padded=cv2.copyMakeBorder(white,1,1,1,1,cv2.BORDER_CONSTANT,value=255)
    cv2.floodFill(padded,None,(0,0),127,flags=4)
    return padded[1:-1,1:-1]==127

def foreground(im):
    if im.dtype!=np.uint8 or im.ndim!=3 or im.shape[2]!=4:
        raise ValueError('Expected an 8-bit RGBA image')
    bg=exterior(im)
    if bg is None:return im
    a=im.copy()
    a[bg,3]=0
    return a

def parts(ref,pred):
    if ref.shape!=pred.shape or ref.ndim!=3 or ref.shape[2]!=4 or ref.dtype!=np.uint8 or pred.dtype!=np.uint8:
        raise ValueError('Expected matching 8-bit RGBA images')
    a,b=cv2.extractChannel(ref,3),cv2.extractChannel(pred,3)
    both=cv2.min(a,b)
    union=cv2.sumElems(cv2.max(a,b))[0]
    if not union:return 0.,0.
    geometry=1-cv2.sumElems(both)[0]/union
    rgbdiff=cv2.absdiff(ref,pred)
    channel_error=fsum(cv2.sumElems(cv2.multiply(u,both,dtype=cv2.CV_32F))[0] for u in cv2.split(rgbdiff)[:3])
    color=channel_error/(3*255*union)
    return geometry,color

def loss(ref,pred):
    """Input is foreground RGBA. Missing or excess alpha costs its mass, overlap costs normalized RGB MAE."""
    return min(1.,sum(parts(ref,pred)))
RINGS={'ring-motif-clique','ring-motif-biclique'}
SEMANTIC={'texture-line','tonal-harmony'}
def tensor_code(code):
    # The pinned renderer's part map is 0 outside geometry, 1 on faces and 2 on sticks.
    anchor='return{width:y,height:g,pixels:d,viewBox:[u,p,b,x],status:e.status'
    assert code.count(anchor)==1 and '_[K]=2' in code and 'k>=0&&(_[M]=1)' in code
    return code.replace(anchor,'for(let m=0;m<_.length;m++)if(!_[m])d[4*m+3]=0;'+anchor)
def rule(n,s):
    if n in SEMANTIC:return None
    if n=='tensor-base-plane':
        assert s['hits'][0]['tag']=='image' and s['hits'][0]['full']
        return 'tensor-part-map'
    hits=s.get('hits',[])
    if not hits:return None
    h=hits[0]
    if (h['i'],h['root'],h['tag'],h['fill'],h['opacity'],h['fillOpacity'],h['stroke'])!=(0,True,'rect','rgb(255, 255, 255)','1','1','none'):return None
    if any(q in h['txt']for q in ['transform=','mask=','clip-path=',' rx=',' ry=']):return None
    if h['full']:return 'viewBox'
    if n in RINGS:return 'ring-viewport'
    if n=='routevis' and h['a']==[0,0,53,51]:return 'routevis-frame'
    if n in ('missig','missig-full-block') and h['a'][:2]==[0,0] and h['a'][3]==100 and s['vb'][:2]==[-3,-3]:return 'white-plot-base'
    return None
REMOVE=r"""spec=>{
const s=document.querySelector('#render > svg')
const el=[...s.querySelectorAll('rect,path,polygon,circle,ellipse,polyline,line,text,use,image')].find(e=>!e.closest('defs,mask,clipPath,symbol,pattern,marker'))
if(el?.parentElement!==s || el.tagName!=='rect')return false
const style=getComputedStyle(el),vb=s.viewBox.baseVal,bb=el.getBBox()
if(style.fill!=='rgb(255, 255, 255)'||style.stroke!=='none'||+style.fillOpacity!==1||+style.opacity!==1||el.rx.baseVal.value||el.ry.baseVal.value||el.transform.baseVal.numberOfItems||style.maskImage!=='none'||style.clipPath!=='none')return false
if(['x','y','width','height'].some((name,j)=>Math.abs(bb[name]-spec.box[j])>.001 || (spec.rule==='viewBox' && Math.abs(bb[name]-vb[name])>.001)))return false
if(spec.rule==='ring-viewport' && s.getAttribute('aria-label')!=='Ring Motifs 网络模式 glyph')return false
el.remove()
return true
}"""
JS=r"""() => {
 const s=document.querySelector('#render > svg')
 if(!s)return {canvas:true};
 const vb=s.viewBox.baseVal, f=[vb.x,vb.y,vb.width,vb.height];
 const marks=[...s.querySelectorAll('rect,path,polygon,circle,ellipse,polyline,line,text,use,image')].filter(el=>!el.closest('defs,mask,clipPath,symbol,pattern,marker'));
 const hits=[];
 for (let i=0;i<marks.length;i++){
   const el=marks[i];
   if(i>0&&el.tagName!=='rect')continue;
   const cs=getComputedStyle(el),box=el.getBBox();
   const a=[box.x,box.y,box.width,box.height];
   if(i!==0&&(cs.fill!=='rgb(255, 255, 255)'||box.width<vb.width*.45||box.height<vb.height*.45))continue;
   const full=f.every((x,j)=>Math.abs(x-a[j])<.001);
   hits.push({i,tag:el.tagName,full,a,fill:cs.fill,opacity:cs.opacity,fillOpacity:cs.fillOpacity,stroke:cs.stroke,root:el.parentElement===s,txt:el.outerHTML.slice(0,145)});
   if(hits.length>=3)break;
 }
 return {vb:f,hits,bg:getComputedStyle(s).backgroundColor};
}"""
GRAD='aortic-vortex'
COLOR=set('bladder-bubble capability-rating concept-eva-glyph correlation-uncertainty cowradar directory-tag-overlap discussion-flows ecomp-pie flow-arrow-outline flow-study-hedgehog lifelines noodles onset-pixel-layers particle-spot particle-target persistent-cluster-radar popi-grid popi-list popi-radial popi-table projective-needle provenance-attribute qtons-distinct qtons-hatch quality-star school-capacity spatial-frequency speech-arrow speech-edge speech-minimap speech-pointer traffic-congestion-intersection wall-shear-stress'.split())
PLATE=COLOR|{GRAD}
LOCAL={'ganviz-classification','missig','missig-full-block'}
TONAL='tonal-harmony'
EXTRA=LOCAL|PLATE|{TONAL,'temporal-cluster','routevis'}
EXTRACT=r"""({n,plate,local,vb,zone})=>{
const svg=document.querySelector('#render>svg'), out={signature:null,removed:0}
if(!svg || (!plate&&!local&&n!=='tonal-harmony'&&n!=='routevis'))return out
const marks=[...svg.querySelectorAll('rect,path,polygon,circle,ellipse,polyline,line,text,use,image')].filter(el=>!el.closest('defs,mask,clipPath,symbol,pattern,marker'))
const view=svg.getBoundingClientRect(),box=svg.viewBox.baseVal
const fit=(f,z)=>{
 const s=1/Math.max(f[2],f[3])
 return [0.5+(z[0]-f[0]-f[2]/2)*s,0.5+(z[1]-f[1]-f[3]/2)*s,z[2]*s,z[3]*s]
}
const edges=([x,y,w,h])=>[x,y,x+w,y+h]
const close=(a,b,t)=>edges(a).every((x,i)=>Math.abs(x-edges(b)[i])<=t)
const screen=e=>{const r=e.getBoundingClientRect();return [(r.x-view.x)/view.width,(r.y-view.y)/view.height,r.width/view.width,r.height/view.height]}
const white='rgb(255, 255, 255)', v=[box.x,box.y,box.width,box.height], full=fit(v,v)
function safe(el){
 if(el.tagName!=='rect'||el.rx.baseVal.value||el.ry.baseVal.value)return false
 const mat=el.getScreenCTM()
 if(!mat||Math.abs(mat.b)+Math.abs(mat.c)>1e-6)return false
 for(let node=el;node&&node!==svg;node=node.parentElement){
  const cs=getComputedStyle(node)
  if(+cs.opacity!==1||cs.filter!=='none'||cs.maskImage!=='none'||cs.display==='none'||cs.visibility!=='visible')return false
  if(cs.clipPath!=='none'&&!(n==='noodles'&&el.dataset.layer==='background'))return false
 }
 const c=getComputedStyle(el)
 return +c.fillOpacity===1&&(c.fill.startsWith('rgb(')||n==='aortic-vortex'&&c.fill.startsWith('url('))
}
for(const [i,e] of marks.entries()){
 if(!safe(e))break
 const cs=getComputedStyle(e),a=screen(e)
 const outer=close(a,full,0.0001)||close(a,fit(vb,vb),0.01)
 const inside=local&&close(a,fit(vb,zone),0.01)
 const nested=n==='noodles'&&i===1&&e.dataset.layer==='background'&&cs.fill==='rgb(0, 0, 0)'
 const route=n==='routevis'&&e.hasAttribute('width')&&e.getAttribute('width')==='53'&&e.getAttribute('height')==='51'&&e.parentElement===svg
 if(!outer&&!inside&&!nested&&!route)break
 if(!plate&&cs.fill!==white)break
 if(!inside&&cs.stroke!=='none')break
 if(i>0&&!nested&&!inside)break
 const paint=cs.fill, gradient=paint.startsWith('url(')?document.getElementById(paint.split('#').pop().split('"')[0])?.innerHTML:null
 if(!out.signature)out.signature=[paint,gradient??'']
 if(cs.stroke!=='none')e.setAttribute('fill','none')
 else e.remove()
 out.removed++
}
if(n==='onset-pixel-layers'){
 // Unoccupied slots may be emitted as blank backing tiles. Retain every active color.
 for(const e of marks)if(e.isConnected&&safe(e)){
   const c=getComputedStyle(e)
   if(c.fill==='rgb(0, 3, 2)'&&c.stroke==='none'&&screen(e)[2]<.25&&screen(e)[3]<.25){e.remove();out.removed++}
 }
}
return out
}"""
