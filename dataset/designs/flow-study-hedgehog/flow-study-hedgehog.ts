type Pair = readonly [number,number];
type Quad = readonly [number,number,number,number];
type Style = 'pin'|'arrow'|'taper';
type State = 'ready'|'zero'|'unknown'|'unknown-magnitude';

type Taper = {rampStart:number;rampPower:number;brightEnd:number;crossfall:number};
interface Display {
  frame:Pair;
  origin:Pair;
  angle:number;
  length:number;
  shaftWidth:number;
  shaftEnd:number;
  pinRadius:number;
  /** Back extent, upper height, lower height, and notch setback. */
  head:Quad;
  taper?:Taper;
  paperPatch?:{rect:Quad;color:string};
}

export type FlowStudyHedgehogInput =
  | {inputKind:'display-proxy';variant:Style;sourceKey:string;record:null;display:Display}
  | {inputKind:'record';variant:Style;record:{vector:Pair|null;equalizedMagnitude:number|null};options:{size:'fixed'|'logarithmic'}};

const finite = (v:unknown):v is number => typeof v==='number' && Number.isFinite(v);
const tuple = (v:readonly unknown[],size:number) => Array.isArray(v) && v.length===size && v.every(finite);

function verifyDisplay(d:Display, variant:Style) {
  const t=d.taper,p=d.paperPatch;
  if (!tuple(d.frame,2)||d.frame.some(x=>x<=0)||!tuple(d.origin,2)||!tuple(d.head,4)||
    d.head.some(x=>x<0)||![d.angle,d.length,d.shaftWidth,d.shaftEnd,d.pinRadius].every(finite)||
    d.length<=0||d.shaftWidth<=0||d.shaftEnd<0||d.shaftEnd>d.length+.001||d.pinRadius<0||
    variant==='taper' && (!t||![t.rampStart,t.rampPower,t.brightEnd,t.crossfall].every(finite)||
      t.rampStart<0||t.rampStart>=255||t.rampPower<=0||t.brightEnd<=0||t.brightEnd>1||t.crossfall<=0)||
    p && (!tuple(p.rect,4)||p.rect[2]<=0||p.rect[3]<=0||!/^#[0-9a-f]{6}$/i.test(p.color))) {
    throw new Error('Invalid in-place geometry or gradient for the flow direction mark.');
  }
}

function projectRecord(input:Extract<FlowStudyHedgehogInput,{inputKind:'record'}>) {
  const {vector,equalizedMagnitude}=input.record;
  const {size}=input.options;
  if (size!=='fixed' && size!=='logarithmic') throw new Error('Unknown mark length option.');
  if (equalizedMagnitude!==null && (!finite(equalizedMagnitude)||equalizedMagnitude<1||equalizedMagnitude>1000)) {
    throw new Error('The study scale requires equalized speeds between 1 and 1000.');
  }
  if (vector!==null && !tuple(vector,2)) throw new Error('Provide a two-dimensional velocity vector or null.');
  const norm=vector===null?null:Math.hypot(...vector);
  if (norm!==null && !finite(norm)) throw new Error('Absolute speed exceeds the representable range.');
  const angle=vector===null||norm===0?0:-Math.atan2(vector[1],vector[0])*180/Math.PI;
  const state:State = vector===null?'unknown':norm===0?'zero':
    size==='logarithmic'&&equalizedMagnitude===null?'unknown-magnitude':'ready';
  const length=size==='logarithmic'&&equalizedMagnitude!==null ? 9*1.2*(2+Math.log(equalizedMagnitude)) : 58;
  const radians=angle*Math.PI/180;
  const d:Display={frame:[136,136],origin:[68-length/2*Math.cos(radians),68-length/2*Math.sin(radians)],
    angle,length,shaftWidth:input.variant==='taper'?13:2.5,shaftEnd:input.variant==='arrow'?length-12:length,
    pinRadius:6.5,head:[21.6,10.8,10.8,12],
    taper:{rampStart:16,rampPower:2.6,brightEnd:.94,crossfall:3.5}};
  return {d,norm,state};
}

export function flowStudyHedgehogGeometry(input:FlowStudyHedgehogInput) {
  const variant=input.variant;
  if (variant!=='pin'&&variant!=='arrow'&&variant!=='taper') throw new Error('Unknown flow mark shape.');
  const result=input.inputKind==='record'?projectRecord(input):{d:input.display,norm:null,state:'ready' as const};
  const {d}=result;
  if (input.inputKind==='display-proxy' && (input.record!==null||!input.sourceKey)) throw new Error('Source velocity vectors must be empty.');
  verifyDisplay(d,variant);
  const {taper,length}=d;
  const rampStops=taper ? Array.from({length:8},(_,i)=>{
    const t=Math.min(i,6)/6;
    return {position:i===7?1:t*taper.brightEnd,value:Math.round(taper.rampStart+(255-taper.rampStart)*t**taper.rampPower)};
  }) : [];
  const crossStops=taper ? Array.from({length:7},(_,i)=>{
    const t=i/6, offset=Math.abs(t-.47)*2;
    return {position:t,opacity:Math.exp(-taper.crossfall*offset*offset)};
  }) : [];
  const [back,top,bottom,notch]=d.head;
  const headPoints=`${length-back},${bottom} ${length},0 ${length-back},${-top} ${length-notch},0`;
  const h=d.shaftWidth/2;
  const taperPath=`M 0 ${-.15*h} Q ${length*.5} ${-.75*h} ${length} ${-.71*h} L ${length} ${.23*h} Q ${length*.58} ${1.25*h} 0 ${.85*h} Z`;
  return {...d,state:result.state,vectorMagnitude:result.norm,rampStops,crossStops,headPoints,taperPath};
}
