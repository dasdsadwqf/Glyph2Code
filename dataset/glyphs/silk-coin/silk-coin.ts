import {polar,annularPath} from '../_shared/smartadp.ts';import style from './silk-coin-style.json' with {type:'json'};
type Point=[number,number];
interface Base{textScale?:number;textOpacity?:number;rootOffset?:Point;frame:[number,number];center:Point;radius:number;reference?:[number,number,number,number];atlasSize?:[number,number]}
export type SilkCoinData=Base&({mode:'coin';inputs:number;outputs:number;bytes:number;fee:number}|{mode:'rose'|'flower'|'circular';values:number[];labels:string[];colors:string[]});
const clamp=(x:number)=>Math.max(0,Math.min(1,x));
const rgb=(v:readonly number[])=>'rgb('+v.map(x=>Math.round(Math.max(0,Math.min(255,x)))).join(',')+')';
const cross=(a:Point,b:Point)=>a[0]*b[1]-a[1]*b[0],dot=(a:Point,b:Point)=>a[0]*b[0]+a[1]*b[1];
const mix=(a:Point,b:Point,t:number):Point=>[a[0]*(1-t)+b[0]*t,a[1]*(1-t)+b[1]*t];
export function petalOutline():Point[]{
 const controls:Point[][]=[[[0,0],[-.18,-.15],[-.42,-.56],[-.35,-.72]],[[-.35,-.72],[-.31,-.82],[-.04,-.9],[0,-1]],[[0,-1],[.04,-.9],[.31,-.82],[.35,-.72]],[[.35,-.72],[.42,-.56],[.18,-.15],[0,0]]];
 return controls.flatMap(c=>Array.from({length:24},(_,i)=>{const t=i/24,u=1-t;return [u*u*u*c[0]![0]+3*u*u*t*c[1]![0]+3*u*t*t*c[2]![0]+t*t*t*c[3]![0],u*u*u*c[0]![1]+3*u*u*t*c[1]![1]+3*u*t*t*c[2]![1]+t*t*t*c[3]![1]] as Point;}));
}
/** Polygon/disk intersection, retaining exact sector areas between circle crossings. */
export function petalCircleArea(points:readonly Point[],r:number){
 if(r<=0)return 0;let area=0;
 for(let i=0;i<points.length;i++){
  const a=points[i]!,b=points[(i+1)%points.length]!,d:Point=[b[0]-a[0],b[1]-a[1]],A=dot(d,d),B=2*dot(a,d),C=dot(a,a)-r*r,disc=B*B-4*A*C;const cuts=[0,1];
  if(A>1e-16&&disc>0)for(const t of [(-B-Math.sqrt(disc))/(2*A),(-B+Math.sqrt(disc))/(2*A)])if(t>1e-12&&t<1-1e-12)cuts.push(t);
  cuts.sort((x,y)=>x-y);
  for(let j=0;j<cuts.length-1;j++){const p=mix(a,b,cuts[j]!),q=mix(a,b,cuts[j+1]!),mid=mix(p,q,.5);area+=dot(mid,mid)<=r*r+1e-12?cross(p,q)/2:r*r*Math.atan2(cross(p,q),dot(p,q))/2;}
 }return Math.abs(area);
}
const outline=petalOutline(),petalArea=petalCircleArea(outline,1);
function fillRadius(value:number){if(value<=0)return 0;if(value>=1)return 1;let lo=0,hi=1;for(let i=0;i<32;i++){const mid=(lo+hi)/2;if(petalCircleArea(outline,mid)<value*petalArea)lo=mid;else hi=mid;}return (lo+hi)/2;}
function wedge(cx:number,cy:number,r:number,start:number,end:number){if(r<=0||end<=start)return '';const a=polar(cx,cy,r,start),b=polar(cx,cy,r,end);return `M ${cx} ${cy} L ${a.x} ${a.y} A ${r} ${r} 0 ${end-start>180?1:0} 1 ${b.x} ${b.y} Z`;}
function viewport(d:Base,points:Point[],pad:number){const xs=points.map(p=>p[0]),ys=points.map(p=>p[1]);const x=Math.min(0,Math.floor(Math.min(...xs)-pad)),y=Math.min(0,Math.floor(Math.min(...ys)-pad)),right=Math.max(d.frame[0],Math.ceil(Math.max(...xs)+pad)),bottom=Math.max(d.frame[1],Math.ceil(Math.max(...ys)+pad));return [x,y,right-x,bottom-y] as [number,number,number,number];}
export function silkCoinGeometry(d:SilkCoinData){
 if(!['coin','rose','flower','circular'].includes(d.mode))throw Error('Unsupported transaction glyph mode');
 if(![...d.frame,...d.center,d.radius].every(Number.isFinite))throw Error('Display values must be finite');
 if([...d.frame,d.radius].some(v=>v<=0))throw Error('Positive frame and radius required');
 const [cx,cy]=d.center,R=d.radius;const circleBounds:Point[]=[[cx-R,cy-R],[cx+R,cy+R]];const viewBox=viewport(d,circleBounds,R*style.outlineRatio/2);
 if(d.mode==='coin'){
  if(![d.inputs,d.outputs,d.bytes,d.fee].every(Number.isFinite))throw Error('Transaction values must be finite');
  if([d.inputs,d.outputs,d.bytes,d.fee].some(v=>v<0))throw Error('Non-negative transaction values required');
  const angle=(n:number)=>n===0?0:Math.min(180,style.addressOffset+style.addressSlope*n);const leftAngle=angle(d.inputs),rightAngle=angle(d.outputs),bodyRadius=R*style.bodyRatio;
  const t=clamp((d.fee-style.feeDomain[0]!)/(style.feeDomain[1]!-style.feeDomain[0]!));const bodyColor=rgb(style.feeLowRGB.map((v,i)=>v*(1-t)+style.feeHighRGB[i]!*t));
  const eyeSide=R*(style.eyeBaseRatio+style.eyePerByteRatio*Math.min(style.byteMax,d.bytes));
  return {mode:'coin' as const,viewBox,leftAngle,rightAngle,leftPath:annularPath(cx,cy,R,bodyRadius,180-leftAngle/2,180+leftAngle/2),rightPath:annularPath(cx,cy,R,bodyRadius,-rightAngle/2,rightAngle/2),bodyRadius,bodyColor,eyeSide,eyeCenter:[cx+style.eyeOffsetRatio[0]!*R,cy+style.eyeOffsetRatio[1]!*R] as Point,eyeStroke:R*style.eyeStrokeRatio,eyeInk:rgb(style.eyeStrokeRGB),outline:rgb(style.outlineRGB),lineWidth:R*style.outlineRatio,blue:rgb(style.blueRGB),textColor:rgb(style.textRGB),textSize:R*style.textRatio*(d.textScale??1),textOpacity:d.textOpacity??1,textOffset:R*style.textOffsetRatio,textBaseline:cy+R*style.textBaselineRatio};
 }
 if(d.values.length!==4||d.labels.length!==4||d.colors.length!==4)throw Error('Exactly four positional values, labels and colors required');
 if(!d.values.every(Number.isFinite))throw Error('Channel values must be finite');const values=d.values.map(clamp);
 if(d.mode==='rose'){
  const points:Point[]=[[cx,cy]];const sectors=values.map((v,i)=>{const radius=R*Math.sqrt(v),start=-160+i*90,end=start+70;for(let a=start;a<=end;a+=1){const p=polar(cx,cy,radius,a);points.push([p.x,p.y]);}return {radius,start,end,path:wedge(cx,cy,radius,start,end),color:d.colors[i]!};});return {mode:'rose' as const,viewBox:viewport(d,points,0),sectors};
 }
 if(d.mode==='flower'){
  const petals=values.map((v,i)=>{const angle=i*Math.PI/2,c=Math.cos(angle),s=Math.sin(angle);const points=outline.map(([x,y])=>[cx+R*(x*c-y*s),cy+R*(x*s+y*c)] as Point);return {path:'M '+points.map(p=>p.join(' ')).join(' L ')+' Z',fillRadius:R*fillRadius(v),color:d.colors[i]!};});return {mode:'flower' as const,viewBox,petals,rootCenter:[cx+R*(d.rootOffset?.[0]??0),cy+R*(d.rootOffset?.[1]??0)] as Point,centerRadius:R*.172,outlineColor:'#a2aaa7',lineWidth:R*.0115,centerColor:'#ddc030'};
 }
 const bodyRadius=R*.81,holeRadius=R*.19,leftR=holeRadius+(bodyRadius-holeRadius)*values[2]!,rightR=holeRadius+(bodyRadius-holeRadius)*values[3]!;
 return {mode:'circular' as const,viewBox,bodyRadius,holeRadius,leftRing:annularPath(cx,cy,R,bodyRadius,90,90+values[0]!*180),rightRing:annularPath(cx,cy,R,bodyRadius,-90,-90+values[1]!*180),leftInner:wedge(cx,cy,leftR,90,270),rightInner:wedge(cx,cy,rightR,-90,90),bodyColor:'#e0bf8d',ringColors:d.colors.slice(0,2),innerColors:d.colors.slice(2,4),outline:'#b8965e',lineWidth:R*.014};
}
