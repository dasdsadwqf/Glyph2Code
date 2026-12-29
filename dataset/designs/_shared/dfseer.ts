import{annularPath,polar}from'./smartadp.ts';
import{orderedStarGeometry}from'./ordered-star.ts';
export interface DFModel{id:string;type:string;accuracy:number;variance?:number}
interface Common{paletteGroup?:'product'|'alternatives';frame:[number,number];models:DFModel[];reference?:[number,number,number,number];atlasSize?:[number,number]}
export interface DFDensity{axisRange:[number,number];baseline:number;halfWidth:number;samples:[number,number][];orientation:'horizontal'|'vertical';side:'both'|'positive';color:string}
export interface DFCircle extends Common{kind:'circle';center:[number,number];radius:number;innerRadius:number;bandRadius:number;startAngle:number;sweep:number;strokeWidth:number;varianceDomain:[number,number];density:DFDensity}
export interface DFBars extends Common{kind:'bars';origin:[number,number];columnStep:number;barWidth:number;plotHeight:number;varianceHeight:number;varianceGap:number;strokeWidth:number;varianceDomain:[number,number];density:DFDensity}
export interface DFStar extends Common{kind:'star';center:[number,number];radius:number;startAngle:number;markerRadius:number;strokeWidth:number}
export type DFSeerData=DFCircle|DFBars|DFStar;
export const dfseerColors:Record<string,string>={myarimax:'#fbb4ae',extra:'#b3cde3',gbdt:'#ccebc5',xgb:'#decbe4',rf:'#fed9a6',cat:'#b3cde3',arimax:'#ccebc5',knn:'#decbe4',unidentified:'#ffffff'};

const finite=(v:number)=>typeof v==='number'&&Number.isFinite(v);
const valid=(...values:number[])=>{if(!values.every(finite))throw Error('Enter valid finite values.');};
export function dfseerVarianceColor(v:number,domain:[number,number]){
 valid(v,...domain);if(domain[1]<=domain[0]||v<domain[0]||v>domain[1])throw Error('Variance must be in the specified range.');
 const t=(v-domain[0])/(domain[1]-domain[0]);return'rgb('+[241,105,19].map(c=>Math.round(255+(c-255)*t)).join(',')+')';
}
function densityPath(d:DFDensity){
 valid(...d.axisRange,d.baseline,d.halfWidth);if(d.halfWidth<0||d.samples.length<2||d.axisRange[0]===d.axisRange[1]
  ||!['horizontal','vertical'].includes(d.orientation)||!['both','positive'].includes(d.side)
  ||d.samples.some(([x,y],i)=>!finite(x)||!finite(y)||x<0||x>1||y<0||(i>0&&x<=d.samples[i-1]![0])))throw Error('Distribution needs ordered 0–1 positions and nonnegative densities.');
 const point=([x,y]:[number,number],side:number)=>{const pos=d.axisRange[0]+x*(d.axisRange[1]-d.axisRange[0]),amp=y*d.halfWidth*side;return d.orientation==='horizontal'?[pos,d.baseline+amp]:[d.baseline+amp,pos];};
 const pts=[...d.samples.map(v=>point(v,1)),...d.samples.slice().reverse().map(v=>point(v,d.side==='both'?-1:0))];
 return{path:pts.map((p,i)=>(i?'L':'M')+p.join(',')).join('')+'Z',points:pts};
}
export function dfseerGeometry(d:DFSeerData){
 valid(...d.frame,d.strokeWidth);if(d.frame.some(v=>v<=0)||d.strokeWidth<=0||!d.models.length||new Set(d.models.map(m=>m.id)).size!==d.models.length
  ||d.models.some(m=>!m.id||!finite(m.accuracy)||m.accuracy<0||m.accuracy>1||!dfseerColors[m.type]))throw Error('Enter distinct model IDs, valid classes and accuracies in 0–1.');
 const palette=d.paletteGroup==='alternatives'?{...dfseerColors,extra:'#fed9a6'}:dfseerColors;
 const points:number[][]=[];const viewport=()=>{const p=d.strokeWidth/2+1,x=Math.min(0,...points.map(v=>v[0]!-p)),y=Math.min(0,...points.map(v=>v[1]!-p));return[x,y,Math.max(d.frame[0],...points.map(v=>v[0]!+p))-x,Math.max(d.frame[1],...points.map(v=>v[1]!+p))-y].join(' ');};
 if(d.kind==='star'){
  valid(...d.center,d.radius,d.startAngle,d.markerRadius);if(d.radius<=0||d.markerRadius<0)throw Error('Enter a positive radius and nonnegative point size.');
  const base=orderedStarGeometry({values:d.models.map(m=>m.accuracy),dataClass:'#999',size:d.frame,center:d.center,radius:d.radius,strokeWidth:d.strokeWidth});
  const axes=base.axes.map(a=>{const angle=a.angle+d.startAngle+90;return{...a,angle,end:polar(...d.center,d.radius,angle),point:polar(...d.center,d.radius*a.value,angle)};});
  axes.forEach(a=>{points.push([a.end.x,a.end.y],[a.point.x-d.markerRadius,a.point.y-d.markerRadius],[a.point.x+d.markerRadius,a.point.y+d.markerRadius]);});
  return{kind:'star' as const,star:{axes,points:axes.map(a=>[a.point.x,a.point.y].join(',')).join(' ')},viewBox:viewport()};
 }
 const ordered=d.models.map((m,i)=>({...m,index:i})).sort((a,b)=>b.accuracy-a.accuracy||a.index-b.index);
 const variances=ordered.map(m=>dfseerVarianceColor(m.variance!,d.varianceDomain)),density=densityPath(d.density);points.push(...density.points);
 if(d.kind==='circle'){
  valid(...d.center,d.radius,d.innerRadius,d.bandRadius,d.startAngle,d.sweep);if(d.innerRadius<=0||d.bandRadius<=d.innerRadius||d.radius<=d.bandRadius||d.sweep<=0||d.sweep>=360)throw Error('Circle requires valid radii and a sector span below 360 degrees.');
  const step=d.sweep/ordered.length,sectors=ordered.map((m,i)=>{
   const start=d.startAngle+i*step,end=start+step,radius=d.bandRadius+(d.radius-d.bandRadius)*m.accuracy;
   const angles=[start,end,...Array.from({length:9},(_,j)=>Math.ceil(start/90)*90+j*90).filter(a=>a<end)];angles.forEach(a=>{const p=polar(...d.center,radius,a);points.push([p.x,p.y]);});
   return{id:m.id,radius,fill:palette[m.type]!,varianceFill:variances[i]!,outer:annularPath(...d.center,radius,d.bandRadius,start,end),band:annularPath(...d.center,d.bandRadius,d.innerRadius,start,end)};
  });return{kind:'circle' as const,sectors,density:density.path,viewBox:viewport()};
 }
 if(d.kind!=='bars')throw Error('Choose a valid DFSeer design.');
 valid(...d.origin,d.columnStep,d.barWidth,d.plotHeight,d.varianceHeight,d.varianceGap);if(d.columnStep<=0||d.barWidth<=0||d.plotHeight<=0||d.varianceHeight<=0||d.varianceGap<0)throw Error('Bar dimensions must be positive with nonnegative gaps.');
 const bars=ordered.map((m,i)=>({id:m.id,x:d.origin[0]+i*d.columnStep,y:d.origin[1]+d.plotHeight*(1-m.accuracy),width:d.barWidth,height:d.plotHeight*m.accuracy,fill:palette[m.type]!}));
 const varianceRects=bars.map((bar,i)=>({...bar,y:d.origin[1]+d.plotHeight+d.varianceGap,height:d.varianceHeight,fill:variances[i]!}));
 [...bars,...varianceRects].forEach(r=>points.push([r.x,r.y],[r.x+r.width,r.y+r.height]));return{kind:'bars' as const,bars,variances:varianceRects,density:density.path,viewBox:viewport()};
}
