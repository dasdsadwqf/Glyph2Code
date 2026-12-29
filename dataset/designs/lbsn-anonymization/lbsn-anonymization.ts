type Point=readonly [number,number];
type Variant='degree'|'displacement';
type DegreeChange='increase'|'decrease'|'unchanged'|'unknown';
type CircleSpec={center:Point;radius:Point;fill:string;stroke:string;width:number};
type Circle=CircleSpec&{role:'original-degree'|'anonymized-degree'};
type Ray={id:string;end:Point;radius:Point};
type Displacement={center:Point;centerRadius:Point;lineWidth:number;pointStrokeWidth:number;
  lineColor:string;anonymizedColor:string;originalColor:string;rays:readonly Ray[]};
type Segment={from:Point;to:Point;color:string;width:number};
type Ruler={x:number;top:number;bottom:number;y0:number;step:number;minorLength:number;majorLength:number;color:string;width:number};
type Context={before?:readonly Segment[];after?:readonly Segment[];ellipse?:CircleSpec;
  label?:{text:string;at:Point;size:number};ruler?:Ruler};
type Options={frame:Point;center:Point;degreeDomain:Point;maxRadius:number;degreeScale:'radius'|'area';pixelsPerDistance:number};
export type LbsnAnonymizationRecord=
  | {variant:'degree';originalDegree:number|null;anonymizedDegree:number|null}
  | {variant:'displacement';points:readonly {id:string;offset:Point|null}[]|null};
type SourceDisplay=
  | {variant:'degree';frame:Point;original:CircleSpec;anonymized:CircleSpec;change:'increase'|'decrease';background:string;context?:Context}
  | {variant:'displacement';frame:Point;displacement:Displacement;background:string;context?:Context};
export type LbsnAnonymizationInput=
  | {inputKind:'display-proxy';record:null;display:SourceDisplay}
  | {inputKind:'record';record:LbsnAnonymizationRecord;options:Options};

const valid=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n)&&Math.abs(n)<=16384;
const positive=(n:unknown):n is number=>valid(n)&&n>0;
const point=(p:Point):boolean=>Array.isArray(p)&&p.length===2&&p.every(valid);
const range=(p:Point)=>point(p)&&p.every(positive);
const rgb=(c:unknown):c is string=>typeof c==='string'&&/^#[\da-f]{6}$/i.test(c);
const paint=(c:unknown)=>rgb(c)||c==='none';
const key=(v:unknown)=>typeof v==='string'&&v.length>0&&v.length<=80;
const checks=(ok:unknown,message:string)=>{if(!ok)throw Error(message);};
const circleOk=(c:CircleSpec)=>c&&point(c.center)&&range(c.radius)&&paint(c.fill)&&rgb(c.stroke)&&positive(c.width);
const segmentOk=(s:Segment)=>s&&point(s.from)&&point(s.to)&&rgb(s.color)&&positive(s.width);
const blue='#a7eefd',white='#ffffff',edge='#5d686c',gray='#343b41';

type Model={circles:readonly Circle[];rays:readonly (Ray&{distance:number|null})[];star:Omit<Displacement,'rays'>|null;
  change:DegreeChange|null;unknown:readonly string[]};
const empty:Model={circles:[],rays:[],star:null,change:null,unknown:[]};

function context(input:Context={}) {
  const {before=[],after=[],ellipse=null,label=null,ruler=null}=input;
  checks(Array.isArray(before)&&before.length<=24&&before.every(segmentOk)&&Array.isArray(after)&&after.length<=12&&
    after.every(segmentOk)&&(!ellipse||circleOk(ellipse))&&(!label||key(label.text)&&point(label.at)&&positive(label.size)),
  'Invalid source background, leader or panel label.');
  if(!ruler)return {before,after,ellipse,label};
  const {x,top,bottom,y0,step,minorLength,majorLength,color,width}=ruler;
  checks([x,top,bottom,y0].every(valid)&&step>=2&&positive(step)&&bottom>top&&bottom-top<4000&&
    step*120>=bottom-top&&positive(minorLength)&&positive(majorLength)&&rgb(color)&&positive(width),'Invalid source reference axes or ticks.');
  const units:Segment[]=[{from:[x,top],to:[x,bottom],color,width}];
  for(let i=Math.ceil((top-y0)/step);i<=(bottom-y0)/step;i++){
    const y=y0+i*step,length=(i%2===0?majorLength:minorLength)/2;
    units.push({from:[x-length,y],to:[x+length,y],color,width});
  }
  return {before:[...before,...units],after,ellipse,label};
}

function original(d:SourceDisplay):Model {
  if(d.variant==='degree'){
    const {original,anonymized,change}=d;
    checks(circleOk(original)&&circleOk(anonymized)&&['increase','decrease'].includes(change)&&
      (change==='increase'?original.radius[0]<anonymized.radius[0]:original.radius[0]>anonymized.radius[0]),
    'Invalid inner or outer node degree range.');
    const pre={...original,role:'original-degree'} as const,post={...anonymized,role:'anonymized-degree'} as const;
    return {...empty,change,circles:change==='increase'?[post,pre]:[pre,post]};
  }
  const {rays,...star}=d.displacement;
  checks(point(star.center)&&range(star.centerRadius)&&[star.lineColor,star.anonymizedColor,star.originalColor].every(rgb)&&
    positive(star.lineWidth)&&positive(star.pointStrokeWidth)&&Array.isArray(rays)&&rays.length>0&&rays.length<=128&&
    rays.every(r=>r&&key(r.id)&&point(r.end)&&range(r.radius)),'Invalid local source star geometry.');
  return {...empty,star,rays:rays.map(r=>({...r,distance:null}))};
}

function inputModel(r:LbsnAnonymizationRecord,o:Options):Model {
  if(r.variant==='degree'){
    const [lo,hi]=o.degreeDomain;
    checks(pairDomain(o.degreeDomain)&&positive(o.maxRadius)&&['radius','area'].includes(o.degreeScale),'Invalid node degree display scale.');
    const {originalDegree:before,anonymizedDegree:after}=r;
    const amount=(v:number|null)=>v===null||Number.isInteger(v)&&v>=lo&&v<=hi;
    checks(amount(before)&&amount(after),'Node degree must be a nonnegative integer within the specified domain.');
    const unknown=[...(before===null?['originalDegree']:[]),...(after===null?['anonymizedDegree']:[])];
    const rise=before!==null&&after!==null&&after>before;
    const change=unknown.length?'unknown':rise?'increase':before===after?'unchanged':'decrease';
    const size=(n:number)=>o.maxRadius*(o.degreeScale==='area'?Math.sqrt(n/hi):n/hi);
    const part=(v:number,role:Circle['role'],fill:string):Circle=>({center:o.center,radius:[size(v),size(v)],role,fill,stroke:edge,width:1.25});
    const pre=before===null||before===0?[]:[part(before,'original-degree',blue)];
    const post=after===null||after===0||before===after?[]:[part(after,'anonymized-degree',before===null?'none':white)];
    return {...empty,change,unknown,circles:rise?[...post,...pre]:[...pre,...post]};
  }
  checks(positive(o.pixelsPerDistance),'Invalid displacement scale.');
  const star={center:o.center,centerRadius:[3.4,3.4] as const,
    lineColor:gray,anonymizedColor:'#e917e9',originalColor:blue,lineWidth:1.25,pointStrokeWidth:1.15};
  const list=r.points;
  checks(list===null||Array.isArray(list)&&list.length<=128&&list.every(p=>p&&key(p.id)&&(p.offset===null||point(p.offset)))&&
    new Set(list.map(p=>p.id)).size===list.length,'Displacements require unique IDs and local planar coordinates.');
  if(list===null)return {...empty,star,unknown:['points']};
  const unknown:string[]=[],rays:Model['rays'][number][]=[];
  for(const p of list){
    if(p.offset===null){unknown.push('offset:'+p.id);continue;}
    const [x,y]=p.offset,k=o.pixelsPerDistance;
    const end=[o.center[0]+k*x,o.center[1]-k*y] as const;
    checks(point(end),'Displacement exceeds canvas coordinate range.');
    rays.push({id:p.id,end,radius:[2.5,2.5],distance:Math.hypot(x,y)});
  }
  return {...empty,star,rays,unknown};
}

const pairDomain=(p:Point)=>point(p)&&p[0]===0&&positive(p[1]);

export function lbsnAnonymizationGeometry(d:LbsnAnonymizationInput) {
  checks(d&&(d.inputKind==='display-proxy'||d.inputKind==='record'),'Choose the source display or a new record.');
  const frame=d.inputKind==='record'?d.options?.frame:d.display?.frame;
  const variant:Variant=d.inputKind==='record'?d.record?.variant:d.display?.variant;
  checks(frame&&range(frame)&&(variant==='degree'||variant==='displacement'),'Invalid mark frame or type.');
  if(d.inputKind==='record'){
    checks(d.options&&point(d.options.center),'Invalid center position.');
    return {...inputModel(d.record,d.options),context:context(),inputKind:d.inputKind,frame,variant,background:safeBackground};
  }
  checks(d.record===null&&rgb(d.display.background),'Source records permit only observable display inputs.');
  return {...original(d.display),context:context(d.display.context),inputKind:d.inputKind,frame,variant,background:d.display.background};
}
const safeBackground='#ffffff';
