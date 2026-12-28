import{surface,projectSurface,type Vec3}from'../_shared/tensor.ts';
import{tensorCamera}from'../_shared/general-tensor-3d.ts';
import{symmetricSpectrum}from'../_shared/uncertain-tensor.ts';
import {strainPrintFaces, type StrainPrintSurface} from './strain-ellipsoid-print.ts';
type P=[number,number];type V=[number,number,number];type Sign=-1|0|1;
export interface StrainTensorRecord{id:string;matrix:number[][]}
export interface StrainTensorAxialSpectrum {
  id: string;
  axis: V;
  axial: number;
  transverse: number;
}
export interface StrainTensorOptions{pixelsPerUnit:number;scaleMode:'raw'|'unit-frobenius';camera:V;projectionDistance?:number|null}
export interface StrainTensorData{inputKind:'display-projection'|'record';mode:'lines'|'surface'|'wire';frame:P;center:P;display:{axes:[V|null,V|null,V|null];signs:[Sign|null,Sign|null,Sign|null]}|null;record:StrainTensorRecord|null;options:StrainTensorOptions|null;colors:{positive:string;negative:string;zero:string;wire:string;unknown:string};lineWidth:number;meshWidth:number;softness:number;light:V;projectionDistance?:number|null;reference?:number[];atlasSize?:number[];sourceEvidence?:any;publicationSurface?:Omit<StrainPrintSurface,'lineWidth'>}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v),vector=(v:unknown,n:number):v is number[]=>Array.isArray(v)&&v.length===n&&v.every(finite),obj=(v:unknown):v is Record<string,any>=>!!v&&typeof v==='object'&&!Array.isArray(v),rgb=(v:unknown):v is string=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v);

export function strainTensorAxialRecord(spectrum: StrainTensorAxialSpectrum): StrainTensorRecord {
  if (!spectrum || typeof spectrum.id !== 'string' || !spectrum.id.trim() ||
      !vector(spectrum.axis, 3) || !finite(spectrum.axial) || !finite(spectrum.transverse)) {
    throw Error('轴向谱须提供 ID、三维轴向与有限的轴向和横向特征值');
  }
  const magnitude = Math.max(...spectrum.axis.map(Math.abs));
  if (magnitude === 0) throw Error('轴向谱需要非零方向');
  const scaled = spectrum.axis.map(value => value / magnitude);
  const length = Math.hypot(...scaled);
  const axis = scaled.map(value => value / length);
  const matrix = axis.map((value, i) => axis.map((other, j) => {
    const axialWeight = value * other;
    return spectrum.axial * axialWeight + spectrum.transverse * (Number(i === j) - axialWeight);
  }));
  if (!matrix.flat().every(finite)) throw Error('轴向谱生成的矩阵超出有限精度');
  return {id: spectrum.id, matrix};
}

export function strainTensorGeometry(d:StrainTensorData){
 if(!d||!['display-projection','record'].includes(d.inputKind)||!['lines','surface','wire'].includes(d.mode)||!vector(d.frame,2)||d.frame.some(v=>v<=0)||!vector(d.center,2)||!vector(d.light,3)||Math.hypot(...d.light)===0||![d.lineWidth,d.meshWidth,d.softness].every(finite)||d.lineWidth<=0||d.meshWidth<=0||d.softness<0||!d.colors||![d.colors.positive,d.colors.negative,d.colors.zero,d.colors.wire,d.colors.unknown].every(rgb))throw Error('张量画布、样式、相机光照或颜色无效');
 let projected:V[];let signs:Sign[];let eigenvalues:number[]|null=null;let status='display-estimate';let rank:number|null;let unknownAxes:number[]=[];let projectionDistance:number|null=null;const validDistance=(v:unknown)=>v===undefined||v===null||finite(v)&&v>0;
 if(d.inputKind==='display-projection'){
  const p=d.display;projectionDistance=d.projectionDistance??null;if(!validDistance(d.projectionDistance))throw Error('透视距离须为正有限数或null正交');if(d.record!==null||d.options!==null||!p||!Array.isArray(p.axes)||p.axes.length!==3||!p.axes.every(v=>v===null||vector(v,3))||!Array.isArray(p.signs)||p.signs.length!==3||!p.signs.every(v=>v===null||[-1,0,1].includes(v))||p.axes.some((a,i)=>(a===null)!==(p.signs[i]===null)||a!==null&&((p.signs[i]===0)!==(Math.hypot(...a)===0))))throw Error('显示估计须明确三根屏幕轴投影和符号，不得混入原始记录；0符号只能配0轴');
  unknownAxes=p.axes.flatMap((v,i)=>v===null?[i]:[]);projected=p.axes.map(v=>v===null?[0,0,0]:[...v]);signs=p.signs.map(v=>v??0);rank=unknownAxes.length?null:signs.filter(v=>v!==0).length;
 }else{
  const o=d.options;if(!o||!validDistance(o.projectionDistance)||!finite(o.pixelsPerUnit)||o.pixelsPerUnit<=0||!['raw','unit-frobenius'].includes(o.scaleMode)||!vector(o.camera,3))throw Error('原始张量需要明确像素尺度、归一方式与相机');
  projectionDistance=o.projectionDistance??null;
  if(d.record===null){projected=[];signs=[];rank=0;status='unknown';}
  else{
   const r=d.record;if(!obj(r)||typeof r.id!=='string'||!r.id.trim()||!Array.isArray(r.matrix)||r.matrix.length!==3||!r.matrix.every(v=>vector(v,3))||r.matrix.some((row,i)=>row.some((v,j)=>v!==r.matrix[j]![i])))throw Error('张量须为有id的有限对称3×3矩阵；未知整体用null');
   const maximum=Math.max(...r.matrix.flat().map(Math.abs)),normalized=r.matrix.map(row=>row.map(v=>maximum===0?0:v/maximum)),norm=Math.hypot(...normalized.flat()),spectrum=maximum===0?[{value:0,vector:[1,0,0]},{value:0,vector:[0,1,0]},{value:0,vector:[0,0,1]}]:symmetricSpectrum(normalized),camera=tensorCamera(...o.camera);
   eigenvalues=spectrum.map(e=>e.value*maximum);if(!eigenvalues.every(finite))throw Error('张量特征值超出双精度范围');
   signs=spectrum.map(e=>Math.sign(e.value)as Sign);rank=signs.filter(v=>v!==0).length;status=rank?'observed':'zero';
   projected=spectrum.map(e=>{const magnitude=(o.scaleMode==='raw'?Math.abs(e.value)*maximum:norm===0?0:Math.abs(e.value)/norm)*o.pixelsPerUnit;return camera(e.vector.map(v=>v*magnitude)as V)as V;});
  }
 }
 if(d.mode!=='lines'&&unknownAxes.length)throw Error('缺少轴投影时不能捏造完整椭球');
 if(d.mode!=='lines'&&signs.some(v=>v<0))throw Error('椭球仅支持半正定张量；负值请使用保留符号的特征线，不可默默取绝对值');
 if(!projected.flat().every(finite))throw Error('屏幕投影超出双精度范围');
 const maxDepth=d.mode==='lines'?Math.max(0,...projected.map(v=>Math.abs(v[2]))):Math.hypot(...projected.map(v=>v[2]));if(projectionDistance!==null&&maxDepth>=projectionDistance)throw Error('glyph穿过透视相机平面；请增加距离或减小显示尺度');
 const screen=(p:Vec3):V=>{const factor=projectionDistance===null?1:1/(1-p[2]/projectionDistance);return[p[0]*factor,p[1]*factor,p[2]];};
 const [cx,cy]=d.center,axes=projected.map((v,i)=>({index:i,projected:v,sign:signs[i]!,color:signs[i]!>0?d.colors.positive:signs[i]!<0?d.colors.negative:d.colors.zero,halfLength3D:Math.hypot(...v),from:[cx+screen(v.map(x=>-x)as V)[0],cy-screen(v.map(x=>-x)as V)[1]]as P,to:[cx+screen(v)[0],cy-screen(v)[1]]as P})).filter(a=>!unknownAxes.includes(a.index));
 const point=(p:Vec3):Vec3=>screen([0,1,2].map(j=>projected.reduce((s,a,i)=>s+p[i]!*a[j]!,0))as V).map(v=>v/44)as V;
 const degenerate=status!=='unknown'&&rank!==null&&rank<3&&d.mode!=='lines';
 const disk=d.mode==='surface'&&rank===2?Array.from({length:72},(_,i)=>{const a=projected.filter((_,j)=>signs[j]!==0),angle=i*Math.PI/36;const p=screen([0,1,2].map(j=>a[0]![j]!*Math.cos(angle)+a[1]![j]!*Math.sin(angle))as V);return[cx+p[0],cy-p[1]]as P;}):null;
 const normLight=Math.hypot(...d.light),light=d.light.map(v=>v/normLight)as V,mesh=status==='unknown'||rank===0||rank===1?[]:surface(1,1);
 const printFaces=d.publicationSurface&&d.inputKind==='display-projection'&&d.mode==='surface'&&rank===3
   ?strainPrintFaces({...d.publicationSurface,lineWidth:d.meshWidth}):[];
 const faces=d.mode==='surface'&&!disk&&!printFaces.length?projectSurface(mesh,point,light):[];
 const seen=new Set<string>();const wire=d.mode!=='wire'?[]:mesh.flatMap(face=>face.flatMap((a,i)=>{const b=face[(i+1)%face.length]!,p=point(a),q=point(b),from:P=[cx+p[0]*44,cy-p[1]*44],to:P=[cx+q[0]*44,cy-q[1]*44],key=[from.map(v=>v.toFixed(8)).join(','),to.map(v=>v.toFixed(8)).join(',')].sort().join('|');if(seen.has(key)||Math.hypot(from[0]-to[0],from[1]-to[1])<1e-9)return[];seen.add(key);return[{from,to}];}));
 const unknownMarker=status==='unknown'||unknownAxes.length===3;
 const rx=unknownMarker?8:d.mode==='lines'||rank===1?Math.max(0,...axes.flatMap(a=>[Math.abs(a.from[0]-cx),Math.abs(a.to[0]-cx)])):Math.hypot(...projected.map(v=>v[0]))/(projectionDistance===null?1:1-maxDepth/projectionDistance),ry=unknownMarker?8:d.mode==='lines'||rank===1?Math.max(0,...axes.flatMap(a=>[Math.abs(a.from[1]-cy),Math.abs(a.to[1]-cy)])):Math.hypot(...projected.map(v=>v[1]))/(projectionDistance===null?1:1-maxDepth/projectionDistance),extent=status==='zero'?5:0,pad=(unknownMarker||rank===0?d.meshWidth:d.mode==='lines'||rank===1?d.lineWidth:d.meshWidth)/2+3*d.softness+1,lineGeometry=!unknownMarker&&rank!==0&&(d.mode==='lines'||rank===1),xs=axes.flatMap(a=>[a.from[0],a.to[0]]),ys=axes.flatMap(a=>[a.from[1],a.to[1]]),left=Math.min(0,(lineGeometry?Math.min(cx,...xs):cx-Math.max(rx,extent))-pad),top=Math.min(0,(lineGeometry?Math.min(cy,...ys):cy-Math.max(ry,extent))-pad),right=Math.max(d.frame[0],(lineGeometry?Math.max(cx,...xs):cx+Math.max(rx,extent))+pad),bottom=Math.max(d.frame[1],(lineGeometry?Math.max(cy,...ys):cy+Math.max(ry,extent))+pad);
 if(![left,top,right-left,bottom-top,...axes.flatMap(a=>[...a.from,...a.to,a.halfLength3D])].every(finite))throw Error('张量视口或线长超出双精度范围');
 return{status,unknownMarker,eigenvalues,projectionDistance,rank,unknownAxes,axes,faces,printFaces,wire,degenerate,disk,
   viewBox:(printFaces.length?[0,0,...d.frame]:[left,top,right-left,bottom-top])as[number,number,number,number]};
}
export function strainTensorFromRecord(base:StrainTensorData,record:StrainTensorRecord|null,options:StrainTensorOptions):StrainTensorData{const d={...base,inputKind:'record'as const,record:structuredClone(record),options:structuredClone(options)};delete d.publicationSurface;strainTensorGeometry(d);return d;}
