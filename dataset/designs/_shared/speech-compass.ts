import{annularPath,polar}from'./smartadp.ts';
import style from'./speech-compass-style.json'with{type:'json'};
export type SpeechDirection='right'|'up'|'left'|'down';
interface Common{frame:[number,number];center:[number,number];angle:number;confidence:number;suppressed:SpeechDirection[];background:boolean;opacity:number;paletteOffset:number;reference?:[number,number,number,number];atlasSize?:[number,number]}
export type SpeechCompassData=Common&({kind:'arrow';length:number;headLengthRatio:number;headWidthRatio:number;stroke:number}|{kind:'pointer';radius:number;stroke:number;ringStroke:number;pointerStart:number;pointerEnd:number}|{kind:'minimap';radius:number;dotRadius:number;dotGap:number}|{kind:'edge';baseRadius:number});
const wrap=(a:number)=>(a%360+360)%360,clamp=(n:number)=>Math.max(0,Math.min(1,n));
export function speechDirectionSuppressed(angle:number,suppressed:readonly SpeechDirection[]){const directions:SpeechDirection[]=['right','up','left','down'];return suppressed.includes(directions[Math.floor(wrap(angle+45)/90)]!);}
export function speechCompassColor(angle:number,palette:'stroke'|'wheel'='stroke'){
 const table=palette==='wheel'?style.wheelPalette:style.strokePalette,a=wrap(angle);let l=table[table.length-1]!,r=table[0]!,t=a;
 for(let i=0;i<table.length-1;i++)if(a>=table[i]![0]!&&a<table[i+1]![0]!){l=table[i]!;r=table[i+1]!;break;}
 let x0=l[0]!,x1=r[0]!;if(x1<=x0){x1+=360;if(t<x0)t+=360;}
 const f=(t-x0)/(x1-x0);return'rgb('+l.slice(1).map((v,i)=>Math.round(v+(r[i+1]!-v)*f)).join(',')+')';
}
export function speechCompassGeometry(d:SpeechCompassData){
 if(![...d.frame,...d.center,d.angle,d.confidence,d.opacity,d.paletteOffset].every(Number.isFinite)||d.frame.some(v=>v<=0)||!Array.isArray(d.suppressed)||d.suppressed.some(v=>!['right','up','left','down'].includes(v)))throw new Error('Enter a valid direction, confidence, canvas and masked sectors.');
 const angle=wrap(d.angle),confidence=clamp(d.confidence),visible=!speechDirectionSuppressed(angle,d.suppressed),color=speechCompassColor(angle+d.paletteOffset,d.kind==='edge'?'wheel':'stroke');
 const result={angle,confidence,visible,color,opacity:clamp(d.opacity),radius:0,stroke:0,ringStroke:0,arrowPath:'',pointerPath:'',edgePath:'',wheel:[]as{path:string;color:string}[],dot:undefined as{cx:number;cy:number;r:number;color:string}|undefined,arcPoints:[]as number[][],viewBox:''};
 const points:number[][]=[];const point=(r:number,a:number)=>{const p=polar(d.center[0],d.center[1],r,-a);return[p.x,p.y]as[number,number];};
 const requirePositive=(...values:number[])=>{if(!values.every(v=>Number.isFinite(v)&&v>0))throw new Error('Enter positive symbol size and stroke width.');};
 if(d.kind==='arrow'){
  requirePositive(d.length,d.headLengthRatio,d.headWidthRatio,d.stroke);const a=angle*Math.PI/180,u=[Math.cos(a),-Math.sin(a)],n=[-u[1]!,u[0]!],tail=point(-d.length/2,angle),tip=point(d.length/2,angle),base=[tip[0]-d.length*d.headLengthRatio*u[0]!,tip[1]-d.length*d.headLengthRatio*u[1]!],l=[base[0]!+d.length*d.headWidthRatio*n[0]!,base[1]!+d.length*d.headWidthRatio*n[1]!],r=[base[0]!-d.length*d.headWidthRatio*n[0]!,base[1]!-d.length*d.headWidthRatio*n[1]!];
  result.arrowPath=visible?`M${tail.join(' ')} L${tip.join(' ')} M${l.join(' ')} L${tip.join(' ')} L${r.join(' ')}`:'';result.stroke=d.stroke;points.push(tail,tip,l,r);
 }else if(d.kind==='pointer'){
  requirePositive(d.radius,d.ringStroke,d.stroke);if(!Number.isFinite(d.pointerStart)||!Number.isFinite(d.pointerEnd)||d.pointerStart<0||d.pointerEnd<=d.pointerStart)throw new Error('Radial pointer end must exceed its nonnegative start.');
  result.radius=d.radius;result.stroke=d.stroke;result.ringStroke=d.ringStroke;result.pointerPath=visible?`M${point(d.radius*d.pointerStart,angle).join(' ')} L${point(d.radius*d.pointerEnd,angle).join(' ')}`:'';points.push([d.center[0]-d.radius,d.center[1]-d.radius],[d.center[0]+d.radius,d.center[1]+d.radius],point(d.radius*d.pointerEnd,angle));
 }else if(d.kind==='minimap'){
  requirePositive(d.radius,d.dotRadius);if(!Number.isFinite(d.dotGap)||d.dotGap<0)throw new Error('Sparkline dot spacing must be nonnegative.');result.radius=d.radius;
  const step=360/style.wheelSegments;
  for(let a=0;a<360;a+=step){const mid=a+step/2;if(!speechDirectionSuppressed(mid,d.suppressed))result.wheel.push({path:annularPath(...d.center,d.radius,0,-a-step-.08,-a+.08),color:speechCompassColor(mid+d.paletteOffset,'wheel')});}
  const dot=point(d.radius+d.dotRadius+d.dotGap,angle);if(visible)result.dot={cx:dot[0],cy:dot[1],r:d.dotRadius,color:speechCompassColor(angle+d.paletteOffset,'wheel')};points.push([d.center[0]-d.radius,d.center[1]-d.radius],[d.center[0]+d.radius,d.center[1]+d.radius],[dot[0]-d.dotRadius,dot[1]-d.dotRadius],[dot[0]+d.dotRadius,dot[1]+d.dotRadius]);
 }else if(d.kind==='edge'){
  requirePositive(d.baseRadius);const r=d.baseRadius*confidence,inside=angle+180;result.radius=r;result.edgePath=visible&&r>0?annularPath(...d.center,r,0,-inside-90,-inside+90):'';
  result.arcPoints=Array.from({length:61},(_,i)=>point(r,inside-90+i*3));points.push(d.center,...result.arcPoints);
 }else throw new Error('Choose a valid direction cue type.');
 const pad=Math.max(result.stroke,result.ringStroke)/2+style.softness*4+1,left=Math.min(0,...points.map(p=>p[0]!-pad)),top=Math.min(0,...points.map(p=>p[1]!-pad)),right=Math.max(d.frame[0],...points.map(p=>p[0]!+pad)),bottom=Math.max(d.frame[1],...points.map(p=>p[1]!+pad));result.viewBox=[left,top,right-left,bottom-top].join(' ');return result;
}
