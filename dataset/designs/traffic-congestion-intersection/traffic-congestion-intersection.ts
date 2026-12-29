import {annularPath} from '../_shared/smartadp.ts';

type Point = readonly [number,number];
type Role = 'inflow'|'outflow'|'entropy'|'scaffold';
type Flow = {to:string;volumeShare:number|null;speedKmh:number|null;normalizedEntropy:number|null};
type Road = {id:string;bearingDegrees:number;inboundVolume:number|null;inboundSpeedKmh:number|null;outflows:readonly Flow[]};
export type TrafficIntersectionRecord = {roads:readonly Road[]};
type Sector = {role:Role;start:number;sweep:number;inner:number;outer:number;fill:string;
  roadId:string;to?:string;value:number|null;stroke?:string;strokeWidth?:number};
type Guide = {radius:number;color:string;width:number};
type Line = {points:readonly Point[];color:string;width:number};
type Label = {text:string;position:Point;size:number;color:string};
type Options = {frame:Point;center:Point;radius:number;maxInboundVolume:number};
type Display = {frame:Point;center:Point;background:string;guide:Guide;sectors:readonly Sector[];
  context?:{lines?:readonly Line[];labels?:readonly Label[]}};
export type TrafficIntersectionData =
  | {inputKind:'record';record:TrafficIntersectionRecord;options:Options}
  | {inputKind:'display-proxy';record:null;display:Display};

const max=8192;
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=max;
const positive=(v:unknown):v is number=>finite(v)&&v>0;
const array=(v:unknown):boolean=>Array.isArray(v);
const fraction=(v:unknown):v is number=>finite(v)&&v>=0&&v<=1;
const point=(v:unknown):v is Point=>Array.isArray(v)&&v.length===2&&v.every(finite);
const color=(v:unknown):v is string=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v);
const key=(v:unknown):v is string=>typeof v==='string'&&v.length>0&&v.length<=24;
const nonnegative=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&v>=0;
const nullable=(v:unknown,valid:(x:unknown)=>boolean)=>v===null||valid(v);
const heading=(a:number)=>((a%360)+360)%360;

function require(check:unknown,message:string):asserts check {
  if(!check)throw Error(message);
}

const speedStops = [[5,'#7c0810'],[10,'#cc3029'],[15,'#e94930'],[20,'#fc9863'],
  [25,'#fdb980'],[30,'#ffd69e'],[35,'#abd578'],[40,'#159139']] as const;
const entropyStops = [[0,'#9c76b8'],[.2,'#c8abd2'],[.4,'#e5cfe7'],[.6,'#f3e5bf'],[.8,'#dec075'],[1,'#bf8533']] as const;

function interpolate(stops:readonly (readonly [number,string])[],value:number) {
  if(value<=stops[0]![0])return stops[0]![1];
  const end=stops.findIndex(([at])=>at>=value);
  if(end<0)return stops.at(-1)![1];
  const [lo,a]=stops[end-1]!,[hi,b]=stops[end]!;
  const t=(value-lo)/(hi-lo);
  return '#'+[1,3,5].map(i=>{
    const l=parseInt(a.slice(i,i+2),16),r=parseInt(b.slice(i,i+2),16);
    return Math.round(l+(r-l)*t).toString(16).padStart(2,'0');
  }).join('');
}

export const trafficSpeedColor=(kmh:number)=>interpolate(speedStops,kmh);
export const trafficEntropyColor=(entropy:number)=>interpolate(entropyStops,entropy);
export const trafficSectorPath=(s:Sector,center:Point)=>
  annularPath(...center,s.outer,s.inner,s.start,s.start+s.sweep);

function contextOf(context:Display['context']={}) {
  const {lines=[],labels=[]}=context;
  require(array(lines)&&lines.length<=48&&lines.every(l=>l&&array(l.points)&&
    l.points.length>=2&&l.points.length<=100&&l.points.every(point)&&color(l.color)&&positive(l.width))&&
    array(labels)&&labels.length<=24&&labels.every(l=>l&&key(l.text)&&point(l.position)&&color(l.color)&&positive(l.size)),
    'Invalid source map or labels.');
  return {lines,labels};
}

function validateRoads(roads:readonly Road[]) {
  require(array(roads)&&roads.length>=2&&roads.length<=12&&roads.every(r=>r&&key(r.id)&&
    finite(r.bearingDegrees)&&nullable(r.inboundVolume,nonnegative)&&nullable(r.inboundSpeedKmh,nonnegative)&&
    array(r.outflows)&&r.outflows.length<roads.length),'Invalid intersection direction or inflow data.');
  const ids=new Set(roads.map(r=>r.id));
  require(ids.size===roads.length&&new Set(roads.map(r=>heading(r.bearingDegrees))).size===roads.length,
    'Road directions and IDs must be unique.');
  for(const road of roads){
    const targets=new Set(road.outflows.map(f=>f?.to));
    require(targets.size===road.outflows.length&&!targets.has(road.id),'Outflow destinations must be unique. No U-turns.');
    require(road.outflows.every(f=>f&&ids.has(f.to)&&nullable(f.volumeShare,fraction)&&
      nullable(f.speedKmh,nonnegative)&&nullable(f.normalizedEntropy,fraction)),'Invalid outflow, speed or normalized entropy.');
  }
}

export function trafficIntersectionGeometry(input:TrafficIntersectionData) {
  require(input?.inputKind==='record'||input?.inputKind==='display-proxy','Invalid input source.');
  const o=input.inputKind==='record'?input.options:input.display;
  require(o&&point(o.frame)&&o.frame.every(positive)&&point(o.center),'Invalid intersection frame.');
  const common={inputKind:input.inputKind,frame:o.frame,center:o.center,unknown:[] as string[]};
  if(input.inputKind==='display-proxy'){
    const {background,guide,sectors,context}=input.display;
    require(input.record===null&&color(background)&&guide&&positive(guide.radius)&&color(guide.color)&&
      positive(guide.width)&&Array.isArray(sectors)&&sectors.length<=160&&sectors.every(s=>s&&
      ['inflow','outflow','entropy','scaffold'].includes(s.role)&&key(s.roadId)&&s.value===null&&
      finite(s.start)&&positive(s.sweep)&&s.sweep<180&&positive(s.inner)&&positive(s.outer)&&s.outer>s.inner&&
      (color(s.fill)||s.fill==='none')&&(!s.stroke||color(s.stroke)&&positive(s.strokeWidth))),
    'Invalid archived polar interval.');
    return {...common,background,guide,sectors,context:contextOf(context)};
  }
  const {center,radius,maxInboundVolume}=input.options;
  require(positive(radius)&&nonnegative(maxInboundVolume)&&maxInboundVolume>0,'Radius and inflow scale must be positive.');
  const roads=input.record?.roads;
  validateRoads(roads);
  const byId=new Map(roads.map(r=>[r.id,r]));
  const sectors:Sector[]=[],unknown:string[]=[];
  const wedge=360/roads.length*.84;
  const add=(roadId:string,role:Role,start:number,sweep:number,inner:number,outer:number,fill:string,
        value:number|null,to?:string)=>{
    sectors.push({roadId,role,start,sweep,inner,outer,fill,value,to});
  };
  for(const road of roads){
    const {id,bearingDegrees,inboundSpeedKmh,inboundVolume,outflows}=road;
    const turn=(to:string)=>heading(byId.get(to)!.bearingDegrees-bearingDegrees);
    for(const [name,value] of [['inboundVolume',inboundVolume],['inboundSpeedKmh',inboundSpeedKmh]]){
      if(value===null)unknown.push(id+':'+name);
    }
    if(inboundVolume===0)continue;
    const start=bearingDegrees-wedge/2;
    sectors.push({roadId:id,role:'scaffold',start,sweep:wedge,inner:radius*.56,outer:radius*1.23,
      fill:'none',stroke:'#d1d5d2',strokeWidth:Math.max(1,radius*.01),value:null});
    if(inboundVolume!==null&&inboundSpeedKmh!==null){
      require(inboundVolume<=maxInboundVolume,'Inflow exceeds the caller-specified scale limit.');
      add(id,'inflow',start,wedge,radius,radius*(1+.20*inboundVolume/maxInboundVolume),
        trafficSpeedColor(inboundSpeedKmh),inboundVolume);
    }
    const destinations=roads.filter(r=>r.id!==id).sort((a,b)=>turn(b.id)-turn(a.id));
    const slot=wedge/destinations.length;
    destinations.forEach(({id:to},index)=>{
      const flow=outflows.find(f=>f.to===to);
      if(!flow)return;
      const {volumeShare,speedKmh,normalizedEntropy}=flow;
      for(const [name,value] of [['volumeShare',volumeShare],['speedKmh',speedKmh],['normalizedEntropy',normalizedEntropy]]){
        if(value===null)unknown.push(id+':'+to+':'+name);
      }
      const angle=start+slot*index;
      if(volumeShare!==null&&volumeShare>0&&speedKmh!==null){
        add(id,'outflow',angle,slot,radius*(1-.34*volumeShare),radius,trafficSpeedColor(speedKmh),volumeShare,to);
      }
      if(normalizedEntropy!==null){
        add(id,'entropy',angle,slot,radius*.505,radius*.590,trafficEntropyColor(normalizedEntropy),normalizedEntropy,to);
      }
    });
  }
  return {...common,center,background:'#ffffff',guide:{radius,color:'#323232',width:Math.max(1,radius*.027)},
    sectors,context:contextOf(),unknown};
}
