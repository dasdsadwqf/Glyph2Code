import{frontSurface,type RasterVertex}from'../_shared/surface-raster.ts';
import{ensembleGeometry,type TensorEnsembleData}from'./tensor-ensemble.ts';
type V=[number,number,number];
const dot=(a:readonly number[],b:readonly number[])=>a.reduce((s,x,i)=>s+x*b[i]!,0);
const cross=(a:readonly number[],b:readonly number[]):V=>[a[1]!*b[2]!-a[2]!*b[1]!,a[2]!*b[0]!-a[0]!*b[2]!,a[0]!*b[1]!-a[1]!*b[0]!];
const unit=(v:readonly number[]):V=>{const l=Math.hypot(...v)||1;return v.map(x=>x/l)as V;};
const rgb=(c:string)=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
export function ensemblePixels(d:TensorEnsembleData){
 const g=ensembleGeometry(d),[width,height]=d.frame,bg=rgb(d.background),pixels=new Uint8ClampedArray(width*height*4);for(let i=0;i<width*height;i++){pixels.set(bg,i*4);pixels[i*4+3]=255;}const info={width,height,pixels,variationKnown:g.variationKnown,status:g.status,orientationAmbiguous:g.aggregation.orientationAmbiguous};if(g.status==='empty')return info;
 const light=unit(d.light),m=d.material;
 const shade=(v:number)=>m.ambient+m.diffuse*clamp(v),specular=(v:number)=>255*m.specular*clamp(v)**m.shininess;
 if(g.pairSheets){
  const layers=g.pairSheets.map(vertices=>frontSurface(vertices,g.triangles,width,height)),colors=[[255,143,48],[40,153,255]];
  for(let i=0;i<width*height;i++){
   const visible=layers.map(layer=>Number.isFinite(layer.depth[i]));if(!visible.some(Boolean))continue;
   for(let k=0;k<3;k++){let value=0;for(let j=0;j<2;j++)if(visible[j])value+=colors[j]![k]!*shade(layers[j]!.brightness[i]!)+specular(layers[j]!.brightness[i]!);pixels[i*4+k]=value*(visible.every(Boolean)?.78:1);}
  }return info;
 }
 // Canonicalize only raster coordinates (1e-8 pixel); preserve analytic fields and matrices.
 const stable=(x:number)=>Math.abs(x)<1e7?Math.round(x*1e8)/1e8:x,positions=g.positions.map(p=>p.map(stable)as V);
 const normals=positions.map(()=>[0,0,0]as V);
 for(const ids of g.triangles){const[a,b,c]=ids.map(i=>positions[i]!),u=b!.map((x,k)=>x-a![k]!),v=c!.map((x,k)=>x-a![k]!),n=cross(u,v),center=a!.map((x,k)=>(x+b![k]!+c![k]!)/3),sign=dot(n,center)<0?-1:1;for(const id of ids)for(let k=0;k<3;k++)normals[id]![k]!+=sign*n[k]!;}
 const vertices=positions.map((p,i):RasterVertex=>[d.center[0]+p[0],d.center[1]+p[1],p[2],Math.max(0,dot(unit([normals[i]![0],-normals[i]![1],normals[i]![2]]),light)),('renderVariations'in g?g.renderVariations?.[i]:null)??0]);const raster=frontSurface(vertices,g.triangles,width,height);
 const columns=[g.view([1,0,0]),g.view([0,1,0]),g.view([0,0,1])],s=g.summary,scaleStd=s?.scaleStd,ratio=s&&scaleStd!==null&&scaleStd!==undefined?1+scaleStd/g.aggregation.traceMean!:1;
 const halo=s&&ratio>1?frontSurface(vertices.map(p=>[d.center[0]+(p[0]-d.center[0])*ratio,d.center[1]+(p[1]-d.center[1])*ratio,p[2]*ratio,p[3]]),g.triangles,width,height):null;
 const phi=(s?.sectorAxis??0)*Math.PI/180,ax=Math.cos(phi),ay=Math.sin(phi),half=(s?.orientationAngle??0)*Math.PI/360;
 for(let y=0;y<height;y++)for(let x=0;x<width;x++){
  const i=y*width+x,offset=i*4,dx=x+.5-d.center[0],dy=y+.5-d.center[1],has=Number.isFinite(raster.depth[i]),along=dx*ax+dy*ay,perp=Math.abs(dx*ay-dy*ax),r=Math.hypot(dx,dy),sector=s&&half>0&&r<=s.sectorRadius&&Math.atan2(perp,Math.abs(along))<=half;
  const fan=sector?[124,119,189].map(v=>v*r/s!.sectorRadius):null;
  if(fan)pixels.set(fan,offset);
  if(halo&&Number.isFinite(halo.depth[i]))pixels.set([0,0,0],offset);
  if(has){
   const brightness=raster.brightness[i]!,factor=shade(brightness),shine=specular(brightness);let color:number[];
   if(d.mode==='dodf'){
    const local=columns.map(col=>dot(col,[dx/d.scale,-dy/d.scale,raster.depth[i]!/d.scale]))as V,physical=g.colorTurn(unit(local)),high=d.variationThreshold!==null&&(!g.variationKnown||raster.field[i]!>g.variationCutoff!);color=high?[118.9,118.9,118.9]:physical.map(v=>255*Math.abs(v));
   }else color=g.baseColor.map(v=>v*255);
   color=color.map(v=>clamp((v*factor+shine)/255)*255);
   if(s&&(s.shapeDensity??0)>0){const spacing=s.dotSpacing/s.shapeDensity!,u=(dx+dy)*Math.SQRT1_2-(s.dotPhase?.[0]??0),v=(dy-dx)*Math.SQRT1_2-(s.dotPhase?.[1]??0),dist=Math.hypot(u-spacing*Math.round(u/spacing),v-spacing*Math.round(v/spacing));if(dist<=s.dotRadius)color=[0,0,0];}
   // A shared one-pixel rim approximates the paper's dark silhouette, not a saved outline.
   if(x===0||y===0||x===width-1||y===height-1||[i-1,i+1,i-width,i+width].some(j=>!Number.isFinite(raster.depth[j])))color=color.map(v=>v*.35);
   pixels.set(color,offset);
  }
  if(fan&&has&&!s?.sectorBehind&&raster.depth[i]!<0)pixels.set(fan,offset);
 }
 return info;
}
