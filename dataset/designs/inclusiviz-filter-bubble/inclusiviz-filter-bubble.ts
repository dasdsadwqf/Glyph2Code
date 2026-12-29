import {polar} from '../_shared/smartadp.ts';

type Point = readonly [number,number];
export type InclusiVizVariant = 'bubble' | 'pie-link' | 'bar-arc';
type Bubble = {center:Point; radius:number; fill:string; stroke:string; strokeWidth:number;
  outline?:{start:number;sweep:number}; rim?:{radius:number;width:number;color:string}};
type Territory = {points:readonly Point[]; color:string};
type Arc = {kind:'arc';center:Point;radius:number;start:number;sweep:number;width:number;color:string;
  stops?:readonly {offset:number;color:string}[]};
type Sector = {kind:'sector';center:Point;radius:number;start:number;sweep:number;color:string};
type Bar = {kind:'bar';base:Point;width:number;height:number;color:string};
type Group = (Arc|Sector|Bar) & {id:string|null;value:number|null};
type Edge = {kind:'edge';points:readonly [Point,Point,Point,Point];head:readonly [Point,Point,Point];
  outerWidth:number;innerWidth:number;outerColor:string;innerColor:string;
  innerPoints?:readonly [Point,Point,Point,Point]};
type Context = {
  leaders?:readonly {points:readonly Point[];width:number;color:string;dash?:readonly [number,number]}[];
  dots?:readonly {center:Point;radius:number;color:string}[];
  texts?:readonly {text:string;position:Point;size:number;color:string;bold?:boolean}[];
};
type Display = {
  frame:Point;
  background:string;
  bubble?:Bubble;
  territory:Territory;
  groups:readonly Group[];
  flow:Arc|Edge;
  context?:Context;
};
type RecordData = {
  population:number|null;
  community:{id:string;color:string}|null;
  boundary:readonly Point[]|null;
  groups:readonly {id:string;share:number;color:string}[]|null;
  visitShare:number|null;
};
type Layout = {
  frame:Point;
  center:Point;
  areaPerResident?:number;
  radius?:number;
  maxFlowWidth?:number;
  flowArcLimitDegrees?:number;
  target?:Point;
};
export type InclusiVizData =
  | {inputKind:'display-proxy';variant:InclusiVizVariant;record:null;display:Display}
  | {inputKind:'record';variant:InclusiVizVariant;record:RecordData;options:Layout};

const bubbleBlue='#4673c5';
const linkDark='#090398';
const linkPale='#d3e3f9';
const max=8192;
const coord=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)&&Math.abs(v)<=max;
const positive=(v:unknown):v is number=>coord(v)&&v>0;
const fraction=(v:unknown):v is number=>coord(v)&&v>=0&&v<=1;
const point=(v:unknown):v is Point=>Array.isArray(v)&&v.length===2&&v.every(coord);
const color=(v:unknown):v is string=>typeof v==='string'&&/^#[\da-f]{6}$/i.test(v);
const text=(v:unknown):v is string=>typeof v==='string'&&v.length>0&&v.length<=140;

function ensure(check:unknown, message:string):asserts check {
  if(!check)throw Error(message);
}

function points(value:readonly Point[], min:number, maxCount:number) {
  return Array.isArray(value)&&value.length>=min&&value.length<=maxCount&&value.every(point);
}

function contextOf(context:Context={}) {
  const {leaders=[],dots=[],texts=[]}=context;
  ensure(Array.isArray(leaders)&&leaders.length<=20&&leaders.every(p=>
    points(p.points,2,256)&&positive(p.width)&&color(p.color)&&
    (!p.dash||(point(p.dash)&&p.dash.every(positive))))&&
    Array.isArray(dots)&&dots.length<=16&&dots.every(p=>point(p.center)&&positive(p.radius)&&color(p.color))&&
    Array.isArray(texts)&&texts.length<=16&&texts.every(p=>text(p.text)&&point(p.position)&&positive(p.size)&&color(p.color)),
  'Invalid source leader or annotation.');
  return {leaders,dots,texts};
}

function groupShape(kind:Group['kind'], mark:Group) {
  if(mark.kind!==kind||!color(mark.color))return false;
  if(mark.kind==='bar')return point(mark.base)&&positive(mark.width)&&coord(mark.height)&&mark.height>=0;
  if(!point(mark.center)||!positive(mark.radius)||!coord(mark.start)||!coord(mark.sweep)||mark.sweep<0||mark.sweep>360)
    return false;
  if(mark.kind==='sector')return true;
  const stops=mark.stops;
  return positive(mark.width)&&(!stops||(Array.isArray(stops)&&stops.length>=2&&stops.length<=16&&
    stops.every((stop,i)=>fraction(stop.offset)&&color(stop.color)&&(i===0||stop.offset>stops[i-1]!.offset))));
}

function arc(center:Point,radius:number,start:number,sweep:number,width:number,color:string):Arc {
  return {kind:'arc',center,radius,start,sweep,width,color};
}

export function inclusiVizArcPoint(mark:Arc|Sector, angle:number) {
  return polar(...mark.center,mark.radius,angle);
}

export function inclusiVizArcPath(mark:Arc|Sector) {
  const {start,sweep,radius}=mark;
  const a=inclusiVizArcPoint(mark,start);
  const b=inclusiVizArcPoint(mark,start+sweep);
  const command=(v:{x:number;y:number},big:boolean)=>`A ${radius} ${radius} 0 ${+big} 1 ${v.x} ${v.y}`;
  const curved=sweep===360
    ? command(inclusiVizArcPoint(mark,start+180),false)+' '+command(b,false)
    : command(b,sweep>180);
  const base=`M ${a.x} ${a.y} ${curved}`;
  return mark.kind==='sector'?`${base} L ${mark.center.join(' ')} Z`:base;
}

export function inclusiVizEdgePath(mark:Edge,inner=false) {
  const [from,...p]=inner&&mark.innerPoints?mark.innerPoints:mark.points;
  return `M ${from.join(' ')} C ${p.map(x=>x.join(' ')).join(' ')}`;
}

export function inclusiVizBubblePath(bubble:Bubble) {
  if(!bubble.outline)return '';
  return inclusiVizArcPath({kind:'arc',center:bubble.center,radius:bubble.radius,
    ...bubble.outline,color:bubble.stroke,width:bubble.strokeWidth})+' Z';
}

function layoutEdge(start:Point,target:Point,width:number,share:number):Edge {
  const [x,y]=start, [tx,ty]=target;
  const rise=ty-y, dx=tx-x;
  const mid:Point=[x+dx*.42,y+rise*.70];
  const distance=Math.hypot(tx-mid[0],ty-mid[1]);
  ensure(distance>0,'Target must differ from the link origin.');
  const unit=[(tx-mid[0])/distance,(ty-mid[1])/distance] as const;
  const base:Point=[tx-unit[0]*width*1.25,ty-unit[1]*width*1.25];
  const left:Point=[base[0]-unit[1]*width*.90,base[1]+unit[0]*width*.90];
  const right:Point=[base[0]+unit[1]*width*.90,base[1]-unit[0]*width*.90];
  return {kind:'edge',points:[start,[x+dx*.78,y+rise*.18],mid,base],
    head:[target,left,right],outerWidth:width,innerWidth:width*share,outerColor:linkPale,innerColor:linkDark};
}

export function inclusiVizGeometry(input:InclusiVizData) {
  const variant=input?.variant;
  ensure(variant==='bubble'||variant==='pie-link'||variant==='bar-arc','Choose a design from Fig. 5.');
  ensure(input.inputKind==='record'||input.inputKind==='display-proxy','Invalid input source.');
  const layout=input.inputKind==='record'?input.options:input.display;
  ensure(layout&&point(layout.frame)&&layout.frame.every(positive),'Invalid frame.');
  const blank={inputKind:input.inputKind,variant,frame:layout.frame,background:'#ffffff',
    bubble:null as Bubble|null, territory:null as Territory|null, groups:[] as Group[],
    flow:null as Arc|Edge|null, context:contextOf(), unknown:[] as (keyof RecordData)[]};
  if(input.inputKind==='display-proxy'){
    const m=input.display;
    ensure(input.record===null&&color(m.background)&&m.territory&&points(m.territory.points,3,256)&&
      color(m.territory.color)&&Array.isArray(m.groups)&&m.groups.length<=24,'Invalid source shape or display data.');
    const kind=variant==='bubble'?'arc':variant==='pie-link'?'sector':'bar';
    ensure(m.groups.every(g=>g&&g.id===null&&g.value===null&&groupShape(kind,g)),
      'Invalid source geometry. Display estimates cannot specify unpublished ratios or identities.');
    const bubble=m.bubble;
    ensure((variant==='pie-link'&&!bubble)||(variant!=='pie-link'&&bubble&&point(bubble.center)&&
      positive(bubble.radius)&&color(bubble.fill)&&color(bubble.stroke)&&positive(bubble.strokeWidth)&&
      (!bubble.rim||(positive(bubble.rim.radius)&&positive(bubble.rim.width)&&color(bubble.rim.color)))&&
      (!bubble.outline||(coord(bubble.outline.start)&&positive(bubble.outline.sweep)&&bubble.outline.sweep<360))),
    'Invalid source window disc.');
    const flow=m.flow;
    ensure(flow&&(variant==='pie-link'&&flow.kind==='edge'&&points(flow.points,4,4)&&points(flow.head,3,3)&&
      (!flow.innerPoints||points(flow.innerPoints,4,4))&&
      positive(flow.outerWidth)&&positive(flow.innerWidth)&&flow.innerWidth<=flow.outerWidth&&
      color(flow.outerColor)&&color(flow.innerColor)||variant!=='pie-link'&&flow.kind==='arc'&&
      groupShape('arc',{...flow,id:null,value:null})), 'Invalid source visit arc or edge.');
    return {...blank,background:m.background,bubble:bubble??null,territory:m.territory,
      groups:[...m.groups],flow,context:contextOf(m.context)};
  }
  const {record,options}=input;
  ensure(record&&point(options.center)&&(record.visitShare===null||fraction(record.visitShare))&&
    (record.population===null||Number.isSafeInteger(record.population)&&record.population>=0)&&
    (record.community===null||text(record.community.id)&&color(record.community.color))&&
    (record.boundary===null||points(record.boundary,3,256)&&record.boundary.every(x=>x.every(c=>Math.abs(c)<=1))),
  'Invalid population, community, normalization bounds or visit share.');
  const shares=record.groups;
  if(shares!==null){
    ensure(Array.isArray(shares)&&shares.length>0&&shares.length<=24&&shares.every(g=>
      g&&text(g.id)&&fraction(g.share)&&color(g.color))&&new Set(shares.map(g=>g.id)).size===shares.length,
    'Invalid group share, color or ID.');
    ensure(Math.abs(shares.reduce((a,b)=>a+b.share,0)-1)<=1e-6,'Group shares must sum to 1.');
  }
  const {population,community,boundary,visitShare}=record;
  const {center,areaPerResident,maxFlowWidth,flowArcLimitDegrees,target}=options;
  const required:(keyof RecordData)[]=variant==='bubble'?['population','community','boundary','groups','visitShare']:
    ['boundary','groups','visitShare'];
  const unknown=required.filter(k=>record[k]===null);
  let radius=options.radius??0;
  if(variant==='bubble'){
    ensure(positive(areaPerResident),'Specify bubble area per resident.');
    radius=population===null?0:Math.sqrt(population*areaPerResident/Math.PI);
  }else ensure(positive(radius),'Alternative design requires an independent display radius.');
  ensure(coord(radius),'Population and area scales exceed layout limits.');
  if(variant==='pie-link')ensure(positive(maxFlowWidth)&&point(target),'The pie variant requires an upper limit for visit link width and a target position.');
  if(variant==='bar-arc')ensure(positive(flowArcLimitDegrees)&&flowArcLimitDegrees<360,'The proportional bar variant requires an available access angle of less than one revolution.');
  if(radius===0)return {...blank,unknown};
  const [cx,cy]=center;
  const bubble:Bubble|null=variant==='pie-link'?null:{center,radius,
    fill:variant==='bubble'?community?.color??'#ffffff':'#ffffff',stroke:variant==='bubble'?community?.color??'#b9b9b9':bubbleBlue,
    strokeWidth:Math.max(1,radius*.05),outline:variant==='bar-arc'?{start:-50,sweep:280}:undefined};
  const territory:Territory|null=boundary===null?null:{
    points:boundary.map(([x,y])=>[cx+x*radius*.58,cy+y*radius*.58]),
    color:variant==='bubble'?community?.color??bubbleBlue:bubbleBlue};
  let offset=-90;
  const groups:Group[]=(shares??[]).map((g,i)=>{
    const {share,id,color:ink}=g;
    const rawSweep=share*360;
    const start=offset;
    offset+=rawSweep;
    if(variant==='bubble')return {...arc(center,radius*.72,start,Math.max(0,rawSweep-Math.min(8,rawSweep*.35)),
      radius*.13,'#ffffff'),id,value:share};
    if(variant==='pie-link')return {kind:'sector',center,radius:radius*.45,start,sweep:Math.min(360,rawSweep),color:ink,id,value:share};
    const width=radius*1.32/shares!.length;
    return {kind:'bar',base:[cx-radius*.66+i*width,cy-radius*.76],width,height:radius*.65*share,color:ink,id,value:share};
  });
  let flow:Arc|Edge|null=null;
  if(visitShare!==null){
    if(variant==='pie-link')flow=layoutEdge(center,target!,maxFlowWidth!,visitShare);
    else if(visitShare>0)flow=arc(center,radius,-90,(variant==='bubble'?360:flowArcLimitDegrees!)*visitShare,
      radius*(variant==='bubble'?.19:.12),variant==='bubble'?(community?.color??bubbleBlue):linkDark);
  }
  return {...blank,bubble,territory,groups,flow,unknown};
}
