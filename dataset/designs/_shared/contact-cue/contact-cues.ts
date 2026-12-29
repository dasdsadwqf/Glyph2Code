import style from'./contact-cues-style.json'with{type:'json'};
type Pair=[number,number];
interface Common{frame:Pair;center:Pair;reference?:readonly[number,number,number,number];atlasSize?:Pair}
export interface ContactSphere extends Common{kind:'sphere';mode:'proximity'|'effort'|'hybrid';level:number;force:number;normalAngle:number;normalTilt:number;baseRadius:number;shadow:boolean}
export interface ContactFilterArrow extends Common{kind:'filter-arrow';length:number;width:number;angle:number;normal:Pair;velocity:Pair;filter:boolean;idleSeconds:number;previousOpacity:number;showHidden:boolean}
export type ContactCueData=ContactSphere|ContactFilterArrow;
const clamp=(n:number)=>Math.max(0,Math.min(1,n));
const finite=(values:readonly number[])=>values.every(Number.isFinite);
export function contactFilterOpacity(normal:Pair,velocity:Pair,idleSeconds:number,previousOpacity:number){
  if(!finite([...normal,...velocity,idleSeconds,previousOpacity])||Math.hypot(...normal)===0||idleSeconds<0)throw new Error('Enter a nonzero contact normal, valid speed and nonnegative rest time.');
  if(Math.hypot(...velocity)===0)return idleSeconds>5?1:clamp(previousOpacity);
  const dot=(normal[0]*velocity[0]+normal[1]*velocity[1])/(Math.hypot(...normal)*Math.hypot(...velocity));
  return clamp((Math.abs(dot)-dot)/2);
}
export function contactCueColor(level:number){
  const t=clamp(level),stops=style.colorStops;let left=stops[0]!,right=stops[stops.length-1]!;
  for(let i=1;i<stops.length;i++)if(t<=stops[i]![0]!){left=stops[i-1]!;right=stops[i]!;break;}
  const f=(t-left[0]!)/(right[0]!-left[0]!);return left.slice(1).map((v,i)=>Math.round(v+(right[i+1]!-v)*f))as[number,number,number];
}
export function contactCueGeometry(d:ContactCueData){
  if(!finite([...d.frame,...d.center])||d.frame.some(v=>v<=0))throw new Error('Enter a valid canvas and contact point.');
  const result={state:d.kind,rx:0,ry:0,color:'',rgb:[0,0,0]as[number,number,number],scales:[1,1,1]as[number,number,number],rotation:0,path:'',opacity:1,displayOpacity:1,ghost:false,viewBox:'',level:0};
  let ex=0,ey=0,pad=3;
  if(d.kind==='sphere'){
    if(!finite([d.level,d.force,d.normalAngle,d.normalTilt,d.baseRadius])||d.baseRadius<=0||!['proximity','effort','hybrid'].includes(d.mode))throw new Error('Enter valid proximity, contact force, normal and positive radius.');
    const level=clamp(d.level),force=clamp(d.force),r=d.baseRadius*(style.radiusMinRatio+(1-style.radiusMinRatio)*level);
    const h=d.mode==='hybrid'&&level===1?1+style.hybridGain*force:1,tilt=Math.min(90,Math.abs(d.normalTilt))*Math.PI/180;
    result.scales=[1/(h*h),h,h];result.rx=r*h;result.ry=r*Math.sqrt(Math.cos(tilt)**2/h**4+Math.sin(tilt)**2*h*h);result.rotation=d.normalAngle-90;result.level=level;
    if(h===1)result.ry=result.rx;
    result.rgb=contactCueColor(level);result.color='rgb('+result.rgb.join(',')+')';
    const a=result.rotation*Math.PI/180;ex=Math.hypot(result.rx*Math.cos(a),result.ry*Math.sin(a));ey=Math.hypot(result.rx*Math.sin(a),result.ry*Math.cos(a));pad=d.shadow?Math.max(6,result.rx*.12):3;
  }else if(d.kind==='filter-arrow'){
    if(!finite([d.length,d.width,d.angle])||d.length<=0||d.width<=0)throw new Error('Enter positive arrow length and width.');
    const alpha=contactFilterOpacity(d.normal,d.velocity,d.idleSeconds,d.previousOpacity);result.opacity=d.filter?alpha:1;result.ghost=d.showHidden&&result.opacity<1;result.displayOpacity=result.ghost?Math.max(style.ghostOpacity,result.opacity):result.opacity;
    const l=d.length,w=d.width,head=l*.31,half=w/2,shaft=w*.24;
    result.path=`M${-l/2} ${-shaft} H${l/2-head} V${-half} L${l/2} 0 L${l/2-head} ${half} V${shaft} H${-l/2}Z`;
    result.rotation=d.angle;result.color=style.arrowColor;
    const a=d.angle*Math.PI/180;ex=Math.abs(l/2*Math.cos(a))+Math.abs(w/2*Math.sin(a));ey=Math.abs(l/2*Math.sin(a))+Math.abs(w/2*Math.cos(a));
  }else throw new Error('Choose a valid contact glyph type.');
  const left=Math.min(0,d.center[0]-ex-pad),top=Math.min(0,d.center[1]-ey-pad),right=Math.max(d.frame[0],d.center[0]+ex+pad),bottom=Math.max(d.frame[1],d.center[1]+ey+pad+(d.kind==='sphere'&&d.shadow?result.ry*.12:0));result.viewBox=[left,top,right-left,bottom-top].join(' ');return result;
}
