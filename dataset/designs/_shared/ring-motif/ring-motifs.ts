import{polar}from'../smartadp.ts';
import{signalArc}from'../mcda.ts';
export interface RingMotifData{kind:'clique'|'biclique';frame:[number,number];center:[number,number];coveredCells:number;presentCells:number;pixelScale:number;rotation:number;color:string;opacity:number;highlightWidth:number;casingWidth:number;shared:{start:number;length:number}[];reference?:[number,number,number,number];atlasSize?:[number,number]}

const finite=(n:number)=>typeof n==='number'&&Number.isFinite(n);
const wrap=(n:number)=>(n%1+1)%1;
export function ringMotifGeometry(d:RingMotifData){
 if(![...d.frame,...d.center,d.coveredCells,d.presentCells,d.pixelScale,d.rotation,d.opacity,d.highlightWidth,d.casingWidth].every(finite)
  ||!['clique','biclique'].includes(d.kind)||d.frame.some(v=>v<=0)||d.coveredCells<0||d.presentCells<0||d.presentCells>d.coveredCells||d.pixelScale<=0
  ||d.opacity<0||d.opacity>1||d.highlightWidth<=0||d.casingWidth<d.highlightWidth||!Array.isArray(d.shared)
  ||d.shared.some(v=>!finite(v.start)||!finite(v.length)||v.length<0||v.length>1))throw Error('Check candidate and present cell counts, ratios, shared interval and positive dimensions.');
 const missing=d.coveredCells-d.presentCells,outerRadius=d.pixelScale*Math.sqrt(d.coveredCells/Math.PI),innerRadius=d.pixelScale*Math.sqrt(missing/Math.PI),outerSide=d.pixelScale*Math.sqrt(d.coveredCells),innerSide=d.pixelScale*Math.sqrt(missing),filledArea=d.presentCells*d.pixelScale**2;
 if(![outerRadius,innerRadius,outerSide,innerSide,filledArea].every(finite))throw Error('Too many cells or excessive scale.');
 const visible=d.coveredCells>0,half=outerSide/2,bodyPoints=d.kind==='clique'?Array.from({length:4},(_,i)=>{const p=polar(0,0,outerRadius,i*90-d.rotation);return[p.x,p.y];}):[[-half,-half],[half,-half],[half,half],[-half,half]];
 const squarePoint=(t:number)=>{const u=wrap(t)*4,i=Math.floor(u),f=u-i;return i===0?[-half+outerSide*f,-half]:i===1?[half,-half+outerSide*f]:i===2?[half-outerSide*f,half]:[-half,half-outerSide*f];};
 const highlights=visible?d.shared.filter(v=>v.length>0).map(v=>{
  const start=wrap(v.start);
  if(d.kind==='clique')return{path:signalArc(outerRadius,v.length*360),rotation:start*360,points:Array.from({length:Math.ceil(v.length*32)+1},(_,i)=>{const p=polar(0,0,outerRadius,(start+v.length*i/Math.ceil(v.length*32))*360-90);return[p.x,p.y];})};
  const end=start+v.length,stops=[start];for(let t=(Math.floor(start*4)+1)/4;t<end-1e-12;t+=.25)stops.push(t);stops.push(end);const points=stops.map(squarePoint);
  return{path:points.map((p,i)=>(i?'L':'M')+p.join(',')).join(' ')+(v.length===1?'Z':''),rotation:0,points};
 }):[];
 const angle=d.rotation*Math.PI/180,c=Math.cos(angle),s=Math.sin(angle),points=[...bodyPoints,...highlights.flatMap(v=>v.points)].map(([x,y])=>[d.center[0]+x!*c-y!*s,d.center[1]+x!*s+y!*c]);
 const pad=d.casingWidth/2+1,left=Math.min(0,...points.map(p=>p[0]!-pad)),top=Math.min(0,...points.map(p=>p[1]!-pad)),right=Math.max(d.frame[0],...points.map(p=>p[0]!+pad)),bottom=Math.max(d.frame[1],...points.map(p=>p[1]!+pad));
 return{visible,outerRadius,innerRadius,outerSide,innerSide,filledArea,highlights,viewBox:[left,top,right-left,bottom-top].join(' ')};
}
export function ringMotifVertexIntervals(order:readonly string[],shared:readonly string[],boundary:{start:number;length:number}={start:0,length:1}):{start:number;length:number}[]{
 if(!finite(boundary.start)||!finite(boundary.length)||boundary.length<=0||boundary.length>1)throw Error('Boundary span must be valid.');
 if(!order.length||new Set(order).size!==order.length||order.some(v=>!v)||shared.some(v=>!order.includes(v)))throw Error('Vertex order must be unique and include the shared vertex.');
 const set=new Set(shared),result:{start:number;length:number}[]=[];let begin=-1;
 for(let i=0;i<=order.length;i++){const selected=i<order.length&&set.has(order[i]!);if(selected&&begin<0)begin=i;if(!selected&&begin>=0){result.push({start:wrap(boundary.start+boundary.length*begin/order.length),length:boundary.length*(i-begin)/order.length});begin=-1;}}
 return result;
}
