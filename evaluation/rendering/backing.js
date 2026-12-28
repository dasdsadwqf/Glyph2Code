// DOM evidence and structural exemptions used by the transparent protocol.
(() => {
const inspect=() => {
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
}
const remove=spec=>{
const s=document.querySelector('#render > svg')
const el=[...s.querySelectorAll('rect,path,polygon,circle,ellipse,polyline,line,text,use,image')].find(e=>!e.closest('defs,mask,clipPath,symbol,pattern,marker'))
if(el?.parentElement!==s || el.tagName!=='rect')return false
const style=getComputedStyle(el),vb=s.viewBox.baseVal,bb=el.getBBox()
if(style.fill!=='rgb(255, 255, 255)'||style.stroke!=='none'||+style.fillOpacity!==1||+style.opacity!==1||el.rx.baseVal.value||el.ry.baseVal.value||el.transform.baseVal.numberOfItems||style.maskImage!=='none'||style.clipPath!=='none')return false
if(['x','y','width','height'].some((name,j)=>Math.abs(bb[name]-spec.box[j])>.001 || (spec.rule==='viewBox' && Math.abs(bb[name]-vb[name])>.001)))return false
if(spec.rule==='ring-viewport' && s.getAttribute('aria-label')!=='Ring Motifs 网络模式 glyph')return false
el.remove()
return true
}
const extract=({n,plate,local,vb,zone})=>{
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
}
window.stripPiccl=()=>{
 const h=document.querySelector('#render')
 if(h.dataset.state==='error')return h.dataset.error || 'PiCCL error'
 const svg=h.querySelector(':scope>svg'),[library,defs,host]=svg.children
 if(defs.localName!=='defs'||library.localName!=='rect'||library.getAttribute('fill')!=='#fff'||library.hasAttribute('class')||host.localName!=='rect'||host.getAttribute('fill')!=='#ffffff'||host.getAttribute('width')!=='256'||host.getAttribute('height')!=='256'||!['width','height'].every((a,i)=>Math.abs(+library.getAttribute(a)-Number(svg.dataset.nativeView.split(/[,\s]+/)[i+2]))<1e-5))throw Error('Unverified PiCCL backing')
 library.remove();host.remove();return null
 }

function rule(name,sample) {
  const h=sample.hits?.[0]
  if(!h || h.i!==0 || !h.root || h.tag!=='rect' || h.fill!=='rgb(255, 255, 255)' ||
     h.opacity!=='1' || h.fillOpacity!=='1' || h.stroke!=='none' ||
     /transform=|mask=|clip-path=| rx=| ry=/.test(h.txt)) return
  if (h.full) return 'viewBox'
  if (['ring-motif-biclique','ring-motif-clique'].includes(name)) return 'ring-viewport'
  if(name==='routevis' && h.a.join(',')==='0,0,53,51')return 'routevis-frame'
  if(['missig','missig-full-block'].includes(name) && !h.a[0]&&!h.a[1] && h.a[3]===100 &&
     sample.vb[0]===-3 && sample.vb[1]===-3)return 'white-plot-base'
}
window.inspectBacking=({name,ref,spec,semantic,structural,inspectRect})=>{
  if(ref && spec || !ref && structural) {
    const evidence=extract(spec)
    if(ref && !['temporal-cluster','tonal-harmony'].includes(name) && !evidence.removed)
      throw Error('Could not isolate reference backing: '+name)
    return {edit:!!evidence.removed,sign:JSON.stringify(evidence.signature)}
  }
  if(!spec && !semantic && (ref ? name!=='tensor-base-plane' : inspectRect)) {
    const sample=inspect()
    const found=rule(ref?name:'generated',sample)
    if(found) {
      const edit=remove({rule:found,box:sample.hits[0].a})
      if(ref&&!edit)throw Error('Could not remove reference background: '+name)
      return {edit}
    }
  }
  return {edit:false}
}
})()
