import { signalArc } from '../mcda.ts';
import { fanSector } from '../biofabric-motif.ts';
type Pair=[number,number];
type Base={frame:Pair;before:number;after:number;reference?:[number,number,number,number];atlasSize?:Pair};
export interface TacticTimeline extends Omit<Base, 'before' | 'after'> {
  mode:'timeline';origin:Pair;cell:Pair;headWidth:number;tailWidth:number;strokeWidth:number;
  before:number|null;after:number|null;continuing:number|null;observedHeadColor?:string;
  context:number;inset:Pair;courtHeight:number;expanded:boolean;outline?:string;
  rallyMass?:number;selected?:boolean;selectionColor?:string;selectionWidth?:number;selectionOutset?:number;autoExtent?:boolean;
  events:{player:'ip'|'op';attributes:number[];frequency:number[]}[];
}
export interface TacticTrapezoid extends Base {
  mode:'trapezoid';origin:Pair;width:number;heights:Pair;gap:number;strokeWidth?:number;
}
export interface TacticCircle extends Base {
  mode:'circle';center:Pair;radius:number;innerRadius:number;attributes:number[];barWidth:number;barHeight:number;
}
export type TacticFlowData=TacticTimeline|TacticTrapezoid|TacticCircle;
const unit=(n:number)=>Number.isFinite(n)?Math.max(0,Math.min(1,n)):0;
export const tacticPlayers={ip:'#f7834b',op:'#006b81'};
export function tacticRateColor(rate:number) {
  const r=unit(rate),weight=Math.abs(r-.5)*2,base=r>=.5?[247,131,75]:[0,107,129];
  return `rgb(${base.map(c=>Math.round(255+(c-255)*weight)).join(',')})`;
}
export function timelineMarks(data:TacticTimeline) {
  const finite=(n:number)=>typeof n==='number'&&Number.isFinite(n);
  const ratio=(n:number|null)=>n===null || (finite(n) && n>=0 && n<=1);
  const mass=data.rallyMass??1;
  if(![...data.frame,...data.origin,...data.cell,data.context,
    ...data.inset,data.headWidth,data.tailWidth,data.strokeWidth,data.courtHeight,mass,data.selectionWidth??2,data.selectionOutset??0].every(finite)
    ||data.frame.some(v=>v<=0)||data.cell.some(v=>v<=0)||mass<=0||data.headWidth<0||data.tailWidth<0||data.courtHeight<0
    ||data.strokeWidth<=0||(data.selectionWidth??2)<=0||(data.selectionOutset??0)<0||data.inset.some(v=>v<0||v>=.5)
    ||![data.before,data.after,data.context,data.continuing].every(ratio)
    ||(data.after===null)!==(data.continuing===null)
    ||(data.after===null&&(data.tailWidth!==0||data.selected))
    ||(data.observedHeadColor!==undefined&&!/^#[0-9a-f]{6}$/i.test(data.observedHeadColor))
    ||!data.events.length
    ||data.events.some(e=>!['ip','op'].includes(e.player)||e.attributes.length!==3||!e.attributes.every(v=>v===0||v===1)
      ||!e.frequency.every(v=>finite(v)&&v>=0&&v<=1)))throw new Error('Invalid tactic data. Supply finite values, positive dimensions, 0–1 ratios and three rows of binary attributes.');
  const [x,y]=data.origin,w=data.cell[0],h=data.cell[1]*mass,height=h*3,width=w*data.events.length;
  const headHeight=height*unit(data.context),head={x:x-data.headWidth,y:y+(height-headHeight)/2,width:data.headWidth,height:headHeight,
    fill:data.before===null?(data.observedHeadColor??null):tacticRateColor(data.before)};
  const tx=x+width,ex=tx+data.tailWidth,cy=y+height/2,half=height*unit(data.continuing??0)/2;
  const tail=data.after===null?null:
    `M${tx},${y} C${tx+data.tailWidth*.4},${y} ${tx+data.tailWidth*.55},${cy-half} ${ex},${cy-half} L${ex},${cy+half} C${tx+data.tailWidth*.55},${cy+half} ${tx+data.tailWidth*.4},${y+height} ${tx},${y+height} Z`;
  const cells=data.events.flatMap((event,column)=>Array.from({length:3},(_,row)=>({
    x:x+column*w+w*data.inset[0],y:y+row*h+h*data.inset[1],width:w*(1-2*data.inset[0]),height:h*(1-2*data.inset[1]),
    fill:tacticPlayers[event.player],row,column,
  })).filter((_,row)=>unit(event.attributes[row]??0)>0));
  const courts=data.expanded?data.events.map((_,column)=>({x:x+column*w+w*.1,y:y+height,width:w*.8,height:data.courtHeight})):[];
  const heat=courts.flatMap((court,column)=>Array.from({length:32},(_,i)=>({
    x:court.x+(i%4)*court.width/4,y:court.y+Math.floor(i/4)*court.height/8,width:court.width/4,height:court.height/8,
    fill:tacticPlayers[data.events[column].player],opacity:unit(data.events[column].frequency[i]??0),column,index:i,
  })).filter(cell=>cell.opacity>0));
  const p=data.selectionOutset??0;
  const selection=data.selected?{d:`M${x},${y-p} H${tx} C${tx+data.tailWidth*.4},${y-p} ${tx+data.tailWidth*.55},${cy-half-p} ${ex+p},${cy-half-p} L${ex+p},${cy+half+p} C${tx+data.tailWidth*.55},${cy+half+p} ${tx+data.tailWidth*.4},${y+height+p} ${tx},${y+height+p} H${x} L${head.x-p},${head.y+head.height+p} V${head.y-p} Z`,fill:'none',stroke:data.selectionColor??'#e00000',strokeWidth:data.selectionWidth??2}:undefined;
  let viewBox=`0 0 ${data.frame.join(' ')}`;
  if(data.autoExtent){
    const pad=Math.max(data.strokeWidth,data.selected?(data.selectionWidth??2)+p:0)+2;
    const x0=Math.min(0,head.x-pad),y0=Math.min(0,y-pad),x1=Math.max(data.frame[0],ex+pad),y1=Math.max(data.frame[1],y+height+(data.expanded?data.courtHeight:0)+pad);
    viewBox=[x0,y0,x1-x0,y1-y0].join(' ');
  }
  return {head,tail,tailFill:data.after===null?null:tacticRateColor(data.after),body:{x,y,width,height},cells,courts,heat,selection,viewBox,rowHeight:h};
}

export function trapezoidParts(data:TacticTrapezoid) {
  const [x,y]=data.origin,[left,right]=data.heights,mid=y+left/2;
  const h0=(left-data.gap)/2,h1=(right-data.gap)/2;
  const split=(fraction:number)=>{
    const f=unit(fraction),delta=h1-h0;
    return Math.abs(delta)<1e-10?f:(-h0+Math.sqrt(Math.max(0,h0*h0+delta*f*(h0+h1))))/delta;
  };
  const edge=(q:number,side:number):Pair=>[x+q*data.width,mid+side*(left+(right-left)*q)/2];
  return [data.before,data.after].flatMap((fraction,row)=>{
    const q=split(fraction),side=row===0?-1:1,center=mid+side*data.gap/2;
    return [{points:[edge(0,side),edge(q,side),[x+q*data.width,center],[x,center]] as Pair[],fill:tacticPlayers.ip},
      {points:[edge(q,side),edge(1,side),[x+data.width,center],[x+q*data.width,center]] as Pair[],fill:'#69a3b3'}];
  });
}
export function circleParts(data:TacticCircle) {
  const radius=(data.radius+data.innerRadius)/2,thickness=data.radius-data.innerRadius;
  const outer=[{start:120,angle:330*unit(data.before),color:tacticPlayers.ip},
    {start:120+330*unit(data.before),angle:330*(1-unit(data.before)),color:'#69a3b3'}]
    .filter(p=>p.angle>0).map(p=>({...p,path:signalArc(radius,p.angle),width:thickness}));
  const inner=[{start:0,angle:360*unit(data.after),color:tacticPlayers.ip},
    {start:360*unit(data.after),angle:360*(1-unit(data.after)),color:'#69a3b3'}]
    .filter(p=>p.angle>0).map(p=>({...p,full:p.angle===360,path:fanSector(data.innerRadius,p.start,p.angle)}));
  const bars=data.attributes.map((v,i)=>({x:data.center[0]+(i-(data.attributes.length-1)/2)*data.barWidth*1.3-data.barWidth/2,
    y:data.center[1]-data.radius-data.barHeight*unit(v),width:data.barWidth,height:data.barHeight*unit(v)}));
  return {outer,inner,bars};
}
