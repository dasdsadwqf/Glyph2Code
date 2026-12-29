import{eigenmodeMesh,symmetricSpectrum,type Mandel,type TensorFamily,type UncertainTensor}from'../_shared/uncertain-tensor.ts';
import{frontSurface}from'../_shared/surface-raster.ts';
export interface TensorNormalDistribution{id:string;mean:Mandel|null;covariance:number[][]|null}
export interface TensorNormalOptions{eigenmode:number;sigma:number;roundoffTolerance:number;mode?:'mean'|'pair';family?:TensorFamily}
export interface TensorNormalData{inputKind:'display-proxy'|'distribution';mode:'mean'|'pair';frame:[number,number];center:[number,number];scale:number;camera:[number,number,number];light:[number,number,number];family:TensorFamily;display:{mean:Mandel;direction:Mandel|null;deviation:number|null;sigma:number}|null;distribution:TensorNormalDistribution|{kind:'empty'}|null;options:TensorNormalOptions|null;render:{background:string;positive:string;negative:string;mean:string;ambient:number;diffuse:number;specular:number;shininess:number;stateSize:number;maxPixels:number};reference?:[number,number,number,number];atlasSize?:[number,number];sourceEvidence?:any}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v);
const color=(v:unknown):v is string=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
const rgb=(c:string)=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16));
function mandel(a:unknown):asserts a is Mandel{if(!Array.isArray(a)||a.length!==6||!a.every(finite))throw Error('Tensor requires 6 finite Mandel coefficients with sqrt2 scaling for shear');}
function optionsValid(o:TensorNormalOptions|null):asserts o is TensorNormalOptions{if(!o||!Number.isInteger(o.eigenmode)||o.eigenmode<0||o.eigenmode>5||!finite(o.sigma)||o.sigma<0||!finite(o.roundoffTolerance)||o.roundoffTolerance<0||o.roundoffTolerance>1e-6||o.mode!==undefined&&!['mean','pair'].includes(o.mode)||o.family!==undefined&&!['ellipsoid','superquadric','blended'].includes(o.family))throw Error('Mode must be in 0–5, sigma nonnegative and covariance rounding tolerance in 0–1e-6');}
function spectrum(c:unknown,tolerance:number){
 if(!Array.isArray(c)||c.length!==6||c.some(row=>!Array.isArray(row)||row.length!==6||!row.every(finite)))throw Error('Covariance must be a finite symmetric positive semidefinite 6×6 matrix');
 const matrix=c as number[][],scale=Math.max(...matrix.flat().map(Math.abs));
 if(scale===0)return{values:[0,0,0,0,0,0],vectors:[0,1,2,3,4,5].map(i=>[0,1,2,3,4,5].map(j=>Number(i===j))as Mandel),normalizedValues:[0,0,0,0,0,0],clipped:0};
 const normalized=matrix.map(row=>row.map(v=>v/scale));for(let i=0;i<6;i++)for(let j=i+1;j<6;j++)if(Math.abs(normalized[i]![j]!-normalized[j]![i]!)>tolerance)throw Error('Asymmetric covariance cannot be silently replaced');
 // Only roundoff-level asymmetry is averaged, under the explicitly supplied tolerance.
 const symmetric=normalized.map((row,i)=>row.map((v,j)=>(v+normalized[j]![i]!)/2));const eigen=symmetricSpectrum(symmetric);let clipped=0;
 const values=eigen.map(s=>{if(s.value<-tolerance)throw Error('Negative covariance eigenvalue. Do not take its absolute value');if(s.value<0)clipped++;const value=Math.max(0,s.value)*scale;if(!finite(value))throw Error('Covariance spectrum exceeds double precision range');return value;});
 const vectors=eigen.map(s=>{const v=[...s.vector],largest=v.reduce((best,x,i)=>Math.abs(x)>Math.abs(v[best]!)?i:best,0),sign=v[largest]!<0?-1:1,n=Math.hypot(...v);return v.map(x=>sign*x/n)as Mandel;});
 return{values,vectors,normalizedValues:eigen.map(s=>Math.max(0,s.value)),clipped};
}
export function addTensorColours(a:number[]|null,b:number[]|null){if(a===null&&b===null)return null;return[0,1,2].map(i=>Math.max(0,Math.min(255,(a?.[i]??0)+(b?.[i]??0))));}
export function tensorNormalGeometry(d:TensorNormalData){
 if(!d||!['display-proxy','distribution'].includes(d.inputKind)||!['mean','pair'].includes(d.mode)||!['ellipsoid','superquadric','blended'].includes(d.family)||!Array.isArray(d.frame)||d.frame.length!==2||!d.frame.every(v=>Number.isSafeInteger(v)&&v>0)||!Array.isArray(d.center)||d.center.length!==2||!d.center.every(finite)||!finite(d.scale)||d.scale<=0||!Array.isArray(d.camera)||d.camera.length!==3||!d.camera.every(finite)||!Array.isArray(d.light)||d.light.length!==3||!d.light.every(finite)||Math.hypot(...d.light)===0||!d.render||![d.render.background,d.render.positive,d.render.negative,d.render.mean].every(color)||![d.render.ambient,d.render.diffuse,d.render.specular].every(v=>finite(v)&&v>=0&&v<=1)||!finite(d.render.shininess)||d.render.shininess<1||!finite(d.render.stateSize)||d.render.stateSize<=0||!Number.isSafeInteger(d.render.maxPixels)||d.render.maxPixels<1)throw Error('Invalid tensor frame, shared scale, camera, material or pixel budget');
 let status:'display-estimate'|'observed'|'unknown'|'empty'='display-estimate',mean:Mandel|null=null,direction:Mandel|null=null,variance:number|null=null,standardDeviation:number|null=null,amplitude:number|null=null,eigenvalues:number[]|null=null,roundoffClippedModes=0,ambiguousMode=false;
 if(d.inputKind==='display-proxy'){
  if(d.distribution!==null||d.options!==null||!d.display)throw Error('Do not mix source display estimates with unverified distribution data');mandel(d.display.mean);mean=[...d.display.mean];
  if(!finite(d.display.sigma)||d.display.sigma<0||d.display.deviation!==null&&(!finite(d.display.deviation)||d.display.deviation<0))throw Error('Invalid estimated standard deviation or sigma');if(d.display.direction!==null)mandel(d.display.direction);
  direction=d.display.direction&&[...d.display.direction];standardDeviation=d.display.deviation;amplitude=standardDeviation===null?null:standardDeviation*d.display.sigma;
 }else{
  optionsValid(d.options);if(d.display!==null)throw Error('Actual distributions cannot reuse source display geometry');const r=d.distribution,o=d.options;
  if(r===null)status='unknown';else if('kind'in r){if(r.kind!=='empty'||Object.keys(r).length!==1)throw Error('Explicitly mark empty positions as{kind:empty}');status='empty';}else{
   if(typeof r.id!=='string'||!r.id.trim())throw Error('Distribution requires an ID');if(r.mean!==null)mandel(r.mean);
   const eig=r.covariance===null?null:spectrum(r.covariance,o.roundoffTolerance);
   if(eig){eigenvalues=eig.values;variance=eig.values[o.eigenmode]!;standardDeviation=Math.sqrt(variance);amplitude=standardDeviation*o.sigma;direction=eig.vectors[o.eigenmode]!;roundoffClippedModes=eig.clipped;ambiguousMode=eig.normalizedValues.some((v,i)=>i!==o.eigenmode&&Math.abs(v-eig.normalizedValues[o.eigenmode]!)<=1e-9*Math.max(1,...eig.normalizedValues));}
   mean=r.mean&&[...r.mean];status=mean&&(d.mode==='mean'||eig)?'observed':'unknown';
  }
 }
 if(amplitude!==null&&!finite(amplitude))throw Error('sigma × standard deviation exceeds double precision range');
 if(d.mode==='pair'&&(!direction||amplitude===null)&&status!=='empty')status='unknown';
 let pairMeans:[Mandel,Mandel]|null=null,sheets:(readonly[number,number,number,number])[][]=[],triangles:number[][]=[],degenerate=false;
 if(mean&&status!=='unknown'&&status!=='empty'){
  const norm=direction?Math.hypot(...direction):1;if(d.mode==='pair'&&amplitude!>0&&!norm)throw Error('A nonzero mode cannot have a zero direction');
  const unit=(direction??[1,0,0,0,0,0]).map(v=>v/(norm||1))as Mandel;
  if(d.mode==='pair'){pairMeans=[mean.map((v,i)=>v+amplitude!*unit[i]!)as Mandel,mean.map((v,i)=>v-amplitude!*unit[i]!)as Mandel];if(!pairMeans.flat().every(finite))throw Error('Confidence interval endpoint exceeds double precision range');}
  const normalization=Math.max(...mean.map(Math.abs),d.mode==='pair'?amplitude!:0);degenerate=normalization===0;
  if(!degenerate){
   const meshScale=d.scale*normalization;if(!finite(meshScale))throw Error('Shared physical scale exceeds double precision range');
   // Numerical conditioning cancels exactly through pixelsPerUnit, without per-glyph visual normalization.
   const data:UncertainTensor={mean:mean.map(v=>v/normalization)as Mandel,covariance:Array.from({length:6},()=>[0,0,0,0,0,0]),family:d.family,frame:d.frame,center:d.center,camera:d.camera,light:d.light,pixelsPerUnit:meshScale,uncertainty:1};
   const mesh=eigenmodeMesh(data,{direction:unit,eigenvalue:d.mode==='pair'?amplitude!/normalization:0,group:'b',index:1},'tensor-adaptive');sheets=d.mode==='mean'?[mesh.sheets[0]!]:mesh.sheets;triangles=mesh.triangles;if(!sheets.flat(2).every(finite))throw Error('Tensor surface produced nonfinite coordinates');
  }
 }
 let x0=0,y0=0,x1=d.frame[0],y1=d.frame[1];if(d.inputKind==='distribution'){
  if(sheets.length){for(const p of sheets.flat()){x0=Math.min(x0,Math.floor(p[0]-3));y0=Math.min(y0,Math.floor(p[1]-3));x1=Math.max(x1,Math.ceil(p[0]+3));y1=Math.max(y1,Math.ceil(p[1]+3));}}
  else{x0=Math.min(x0,Math.floor(d.center[0]-d.render.stateSize));y0=Math.min(y0,Math.floor(d.center[1]-d.render.stateSize));x1=Math.max(x1,Math.ceil(d.center[0]+d.render.stateSize));y1=Math.max(y1,Math.ceil(d.center[1]+d.render.stateSize));}
 }
 const viewBox:[number,number,number,number]=[x0,y0,x1-x0,y1-y0];if(!viewBox.every(Number.isSafeInteger)||viewBox[2]*viewBox[3]>d.render.maxPixels)throw Error('Canvas exceeds maxPixels. Increase the budget or specify a shared scale. Resolution will not decrease automatically');
 return{status,mean,pairMeans,variance,standardDeviation,amplitude,eigenvalues,roundoffClippedModes,ambiguousMode,degenerate,sheets,triangles,viewBox,marker:status==='empty'?'∅':status==='unknown'?'?':degenerate?'0':null};
}
export function tensorNormalFromDistribution(base:TensorNormalData,distribution:TensorNormalData['distribution'],options:TensorNormalOptions){optionsValid(options);const d=structuredClone(base);d.inputKind='distribution';d.display=null;d.distribution=structuredClone(distribution);d.options=structuredClone(options);if(options.mode!==undefined)d.mode=options.mode;if(options.family!==undefined)d.family=options.family;tensorNormalGeometry(d);return d;}
export function tensorNormalPixels(d:TensorNormalData){
 const g=tensorNormalGeometry(d),[x0,y0,width,height]=g.viewBox,bg=rgb(d.render.background),pixels=new Uint8ClampedArray(width*height*4);for(let i=0;i<width*height;i++){pixels.set(bg,i*4);pixels[i*4+3]=255;}
 const layers=g.sheets.map(sheet=>frontSurface(sheet.map(p=>[p[0]-x0,p[1]-y0,p[2],p[3]]),g.triangles,width,height)),tones=d.mode==='mean'?[rgb(d.render.mean)]:[rgb(d.render.positive),rgb(d.render.negative)],m=d.render;
 for(let i=0;i<width*height;i++){
  const values=layers.map((layer,j)=>{if(!Number.isFinite(layer.depth[i]))return null;const light=Math.max(0,Math.min(1,layer.brightness[i]!));return tones[j]!.map(c=>Math.min(255,c*(m.ambient+m.diffuse*light)+255*m.specular*light**m.shininess));});
  const c=addTensorColours(values[0]??null,values[1]??null);if(c)pixels.set(c,i*4);
 }
 return{width,height,pixels,geometry:g};
}
