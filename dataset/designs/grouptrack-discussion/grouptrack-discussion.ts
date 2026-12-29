import {annularPath,polar} from '../_shared/smartadp.ts';

type Point=readonly [number,number];
type Variant='timeline'|'group'|'topic';
type Arc={role:'topic'|'duration'|'interactions';id:string;start:number;sweep:number;
  inner:number;outer:number;color:string};
type Bar={id:string;angle:number;low:number;high:number;width:number;color:string};
type Spiral={constant:number;pitch:number;start:number;end:number;color:string;width:number};
type Radar={id:string;angle:number;radius:number};
type TopicCount={id:string;weight:number|null;color:string};
type Disc={radius:number;color:string};
type SharedFrame={frame:Point;center:Point};
type Display=SharedFrame&{variant:Variant;spiral?:Spiral;bars?:readonly Bar[];arcs?:readonly Arc[];
  radar?:readonly Radar[];axisRadius?:number;innerDisc?:Disc;radarFill?:string;radarAxisColor?:string};
type Options=SharedFrame&{radius:number;secondsPerTurn:number;speechReference:number;
  interactionReference:number;durationReference:number};
export type GroupTrackRecord =
  | {variant:'timeline';durationSeconds:number|null;intervals:readonly {
      seconds:number;speech:readonly {id:string;amount:number|null;color:string}[]}[]}
  | {variant:'group';topics:readonly TopicCount[]|null;interactions:number|null;durationSeconds:number|null;
      speakers:readonly {id:string;count:number|null}[]|null}
  | {variant:'topic';topics:readonly TopicCount[]|null;speechVolume:number|null;interactions:number|null};
export type GroupTrackData =
  | {inputKind:'display-proxy';record:null;display:Display}
  | {inputKind:'record';record:GroupTrackRecord;options:Options};

const tau=2*Math.PI,limit=16384;
const number=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=limit;
const positive=(v:unknown):v is number=>number(v)&&v>0;
const metric=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
const nullable=(v:unknown)=>v===null||metric(v);
const array=(v:unknown):boolean=>Array.isArray(v);
const point=(v:unknown):v is Point=>array(v)&&(v as Point).length===2&&(v as Point).every(number);
const color=(v:unknown):v is string=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
const id=(v:unknown):v is string=>typeof v==='string'&&v.length>0&&v.length<=40;

function require(v:unknown,message:string):asserts v {
  if(!v)throw Error(message);
}

export function groupTrackRadial(center:Point,distance:number,angle:number) {
  return [center[0]+distance*Math.cos(angle),center[1]+distance*Math.sin(angle)] as const;
}

export function groupTrackSpiral(center:Point,data:Spiral) {
  const steps=Math.min(1024,Math.ceil((data.end-data.start)*46));
  return Array.from({length:steps+1},(_,i)=>{
    const angle=data.start+(data.end-data.start)*i/steps;
    return groupTrackRadial(center,data.constant+data.pitch*angle,angle);
  });
}

export function groupTrackArc(center:Point,data:Arc) {
  const {inner,outer,start,sweep}=data;
  if(sweep<360)return annularPath(...center,outer,inner,start,start+sweep);
  return annularPath(...center,outer,inner,start,start+180)+' '+annularPath(...center,outer,inner,start+180,start+360);
}

export const groupTrackRadarPoint=(center:Point,datum:Radar,delta=0)=>{
  const p=polar(...center,datum.radius+delta,datum.angle);
  return [p.x,p.y] as const;
};

function radarPolygon(center:Point, points:readonly Radar[]) {
  return points.length>=3?[...points].sort((a,b)=>a.angle-b.angle).map(p=>groupTrackRadarPoint(center,p)):[];
}

const variantOf=(v:unknown):v is Variant=>v==='timeline'||v==='group'||v==='topic';

function observed(d:Display) {
  const {variant,spiral=null,bars=[],arcs=[],radar=[],axisRadius=0,innerDisc=null,
    radarFill='#ffb75a',radarAxisColor='#5c5c5c'}=d;
  require(!spiral||(number(spiral.constant)&&positive(spiral.pitch)&&number(spiral.start)&&
    number(spiral.end)&&spiral.end>spiral.start&&spiral.end-spiral.start<=tau*10&&
    spiral.constant+spiral.pitch*spiral.start>=0&&spiral.constant+spiral.pitch*spiral.end<=limit&&
    positive(spiral.width)&&color(spiral.color)),'Invalid original spiral position.');
  require(array(bars)&&bars.length<=800&&bars.every(b=>b&&id(b.id)&&number(b.angle)&&number(b.low)&&
    positive(b.high)&&b.low>=0&&b.high>b.low&&positive(b.width)&&color(b.color))&&
    array(arcs)&&arcs.length<=28&&arcs.every(a=>a&&['topic','duration','interactions'].includes(a.role)&&
      id(a.id)&&number(a.start)&&positive(a.sweep)&&a.sweep<=360&&positive(a.inner)&&positive(a.outer)&&
      a.outer>a.inner&&color(a.color)),'Invalid original bar height, angular domain or color.');
  require(array(radar)&&radar.length<=12&&radar.every(p=>p&&id(p.id)&&number(p.angle)&&number(p.radius)&&p.radius>=0)&&
    number(axisRadius)&&axisRadius>=0&&(!innerDisc||(number(innerDisc.radius)&&innerDisc.radius>=0&&color(innerDisc.color)))&&
    color(radarFill)&&color(radarAxisColor)&&
    (variant==='timeline'?spiral&&arcs.length===0:!spiral&&bars.length===0),'Invalid source radar, interaction circle or rendering.');
  return {spiral,bars,arcs,radar,radarPolygon:radarPolygon(d.center,radar),axisRadius,innerDisc,radarFill,radarAxisColor};
}

function topicArcs(topics:readonly TopicCount[]|null,r:number) {
  if(topics===null)return [];
  require(array(topics)&&topics.length<=24&&topics.every(t=>t&&id(t.id)&&nullable(t.weight)&&color(t.color))&&
    new Set(topics.map(t=>t.id)).size===topics.length,'Invalid topic record.');
  const sum=topics.reduce((n,v)=>n+(v.weight??0),0);
  if(r===0||!Number.isFinite(sum)||sum<=0||topics.some(t=>t.weight===null))return [];
  let angle=-90;
  return topics.filter(t=>t.weight!>0).map(t=>{
    const sweep=Math.min(360,360*t.weight!/sum),start=angle;
    angle+=sweep;
    return {role:'topic' as const,id:t.id,start,sweep,inner:r*.66,outer:r,color:t.color};
  });
}

const blank={spiral:null as Spiral|null,bars:[] as Bar[],arcs:[] as Arc[],radar:[] as Radar[],
  radarPolygon:[] as Point[],axisRadius:0,innerDisc:null as Disc|null,radarFill:'#ffc276',radarAxisColor:'#6d655b'};

function metricShare(value:number|null,max:number) {
  require(nullable(value)&&(value===null||value<=max),'Speech, duration or interaction outside calibrated range.');
  return value===null?null:value/max;
}

export function groupTrackGeometry(input:GroupTrackData) {
  require(input?.inputKind==='record'||input?.inputKind==='display-proxy','Invalid input source.');
  const opt=input.inputKind==='record'?input.options:input.display;
  require(opt&&point(opt.frame)&&opt.frame.every(positive)&&point(opt.center),'Invalid frame bounds.');
  const frame={frame:opt.frame,center:opt.center,inputKind:input.inputKind};
  if(input.inputKind==='display-proxy'){
    require(input.record===null&&variantOf(input.display.variant),'Source window excludes unpublished speech logs.');
    return {...frame,variant:input.display.variant,...observed(input.display),unknown:[] as string[]};
  }
  const {record:r,options:o}=input;
  require(r&&variantOf(r.variant)&&positive(o.radius)&&metric(o.secondsPerTurn)&&o.secondsPerTurn>0&&
    metric(o.speechReference)&&o.speechReference>0&&metric(o.interactionReference)&&o.interactionReference>0&&
    metric(o.durationReference)&&o.durationReference>0,'Invalid record or display calibration.');
  const {radius,speechReference,interactionReference,durationReference}=o;
  const base={...frame,...blank,variant:r.variant,unknown:[] as string[]};
  if(r.variant==='timeline'){
    const start=-Math.PI/2;
    const turns=metricShare(r.durationSeconds,o.secondsPerTurn*10);
    if(turns===null)return {...base,unknown:['durationSeconds']};
    require(array(r.intervals)&&r.intervals.length<=400&&r.intervals.every((bin,i)=>bin&&metric(bin.seconds)&&
      bin.seconds<=r.durationSeconds!&&(i===0||bin.seconds>r.intervals[i-1]!.seconds)&&array(bin.speech)&&
      bin.speech.length<=12&&bin.speech.every(s=>s&&id(s.id)&&nullable(s.amount)&&color(s.color))&&
      new Set(bin.speech.map(s=>s.id)).size===bin.speech.length),'Invalid time bin or speaker value.');
    if(turns===0)return base;
    const pitch=radius*.29/tau,constant=radius*.22-pitch*start;
    const end=start+turns*10*tau;
    const unknown:string[]=[];
    const bars:Bar[]=[];
    for(const bin of r.intervals){
      const angle=start+bin.seconds/o.secondsPerTurn*tau;
      let radial=constant+pitch*angle;
      for(const speech of bin.speech){
        const ratio=metricShare(speech.amount,speechReference);
        if(ratio===null){unknown.push(speech.id+'@'+bin.seconds);break;}
        const height=ratio*radius*.19;
        if(height>0){
          bars.push({id:speech.id,angle,low:radial,high:radial+height,width:Math.max(1,radius*.032),color:speech.color});
          radial+=height;
        }
      }
    }
    return {...base,spiral:{constant,pitch,start,end,width:1,color:'#808584'},bars,unknown};
  }
  const interaction=metricShare(r.interactions,interactionReference);
  if(r.variant==='topic'){
    const speech=metricShare(r.speechVolume,speechReference);
    const visibleRadius=speech===null?0:radius*Math.sqrt(speech);
    const arcs=topicArcs(r.topics,visibleRadius);
    const topicUnknown=r.topics===null||r.topics.some(t=>t.weight===null);
    return {...base,arcs,innerDisc:interaction===null||speech===null?null:
      {radius:visibleRadius*.61*Math.sqrt(interaction),color:'#bfbfbf'},
      unknown:[...(topicUnknown?['topics']:[]),...(interaction===null?['interactions']:[]),...(speech===null?['speechVolume']:[])]};
  }
  const duration=metricShare(r.durationSeconds,durationReference);
  const arcs:Arc[]=topicArcs(r.topics,radius*.78);
  if(interaction!==null&&interaction>0)arcs.push({role:'interactions',id:'interactions',start:-90,sweep:interaction*360,
    inner:radius*.81,outer:radius*.87,color:'#80c9ef'});
  if(duration!==null&&duration>0)arcs.push({role:'duration',id:'duration',start:-90,sweep:duration*360,
    inner:radius*.91,outer:radius,color:'#ffd722'});
  const {speakers}=r;
  require(speakers===null||array(speakers)&&speakers.length>=3&&speakers.length<=12&&
    speakers.every(s=>s&&id(s.id)&&nullable(s.count))&&new Set(speakers.map(s=>s.id)).size===speakers.length,'Invalid member radar input.');
  const radar=(speakers??[]).flatMap((s,i,all)=>{
    const ratio=metricShare(s.count,speechReference);
    return ratio===null?[]:[{id:s.id,angle:90+i*360/all.length,radius:radius*.48*ratio}];
  });
  const complete=speakers!==null&&speakers.length===radar.length;
  const topicUnknown=r.topics===null||r.topics.some(t=>t.weight===null);
  return {...base,arcs,radar,radarPolygon:complete?radarPolygon(o.center,radar):[],axisRadius:radius*.52,
    unknown:[...(topicUnknown?['topics']:[]),...(!complete?['speakers']:[]),
      ...(interaction===null?['interactions']:[]),...(duration===null?['durationSeconds']:[])]};
}
