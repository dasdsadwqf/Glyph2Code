import{polar}from'../_shared/smartadp.ts';
export interface WheelSample{time:number;value:number}
export interface WheelSeries{name:string;ink:string;strokeWidth:number;timeOffset:number;timeSpan:number;angleOffset?:number;samples:WheelSample[]}
export interface TimeWheelData{
  frame:readonly[number,number];center:readonly[number,number];baseRadius:number;valueScale:number;startAngle:number;
  series:WheelSeries[];label:string;labelSize:number;labelBold:boolean;showTimeArrows:boolean;arrowRadius:number;arrowSize:number;
  reference?:readonly[number,number,number,number];atlasSize?:readonly[number,number];
}
export function timeWheelGeometry(d:TimeWheelData){
  if(!d.series.length||![...d.frame,...d.center,d.baseRadius,d.valueScale,d.startAngle,d.labelSize,d.arrowRadius,d.arrowSize].every(Number.isFinite)||d.frame.some(v=>v<=0)||d.baseRadius<0||d.valueScale<=0)throw new Error('Provide valid multivariate time series and display scales.');
  const series=d.series.map((s,i)=>{
    if(s.samples.length<2||![s.timeOffset,s.timeSpan,s.strokeWidth,s.angleOffset??0].every(Number.isFinite)||s.timeSpan<=0||s.strokeWidth<=0)throw new Error('Each attribute requires at least two valid times and a positive display span.');
    for(let j=0;j<s.samples.length;j++){
      const p=s.samples[j]!;if(!Number.isFinite(p.time)||!Number.isFinite(p.value)||p.time<0||p.time>1||p.value<0||(j>0&&p.time<=s.samples[j-1]!.time))throw new Error('Times must increase strictly in 0–1. Values must be finite and nonnegative.');
    }
    const angle=d.startAngle+i*360/d.series.length+(s.angleOffset??0),r=angle*Math.PI/180;
    const points=s.samples.map(p=>{const t=s.timeOffset+p.time*s.timeSpan,value=d.baseRadius+p.value*d.valueScale;return{x:d.center[0]-Math.sin(r)*t+Math.cos(r)*value,y:d.center[1]+Math.cos(r)*t+Math.sin(r)*value};});
    return{name:s.name,ink:s.ink,strokeWidth:s.strokeWidth,angle,points,polyline:points.map(p=>`${p.x},${p.y}`).join(' ')};
  });
  const arrows=d.showTimeArrows?d.series.map((_,i)=>{
    const angle=d.startAngle+i*360/d.series.length,r=angle*Math.PI/180,p=polar(d.center[0],d.center[1],d.arrowRadius,angle),u={x:-Math.sin(r),y:Math.cos(r)},v={x:Math.cos(r),y:Math.sin(r)},size=d.arrowSize;
    return[{x:p.x+u.x*size*.65,y:p.y+u.y*size*.65},{x:p.x-u.x*size*.6+v.x*size*.5,y:p.y-u.y*size*.6+v.y*size*.5},{x:p.x-u.x*size*.6-v.x*size*.5,y:p.y-u.y*size*.6-v.y*size*.5}].map(p=>`${p.x},${p.y}`).join(' ');
  }):[];
  const points=series.flatMap(s=>s.points),pad=Math.max(1,...series.map(s=>s.strokeWidth/2));
  const minX=Math.min(0,...points.map(p=>p.x-pad)),minY=Math.min(0,...points.map(p=>p.y-pad)),maxX=Math.max(d.frame[0],...points.map(p=>p.x+pad)),maxY=Math.max(d.frame[1],...points.map(p=>p.y+pad));
  const bounds=[minX,minY,maxX-minX,maxY-minY]as const;
  return{series,arrows,bounds,viewBox:bounds.join(' ')};
}
