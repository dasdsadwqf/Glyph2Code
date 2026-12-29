type Point=readonly [number,number]
type Box=readonly [number,number,number,number]
type Vector=readonly [number,number,number]
type Transform=readonly [number,0,0,number,number,number]
type Axis=0|1|2
type Pose={azimuth:number;elevation:number}
type ColorStop={at:number;color:string}
type OpacitySample={at:number;opacity:number}

export type SpreadsheetParameterRecord =
  | {kind:'color-map';stops:readonly ColorStop[]}
  | {kind:'opacity-map';samples:readonly OpacitySample[]}
  | {kind:'isovalue';value:number;distribution:readonly number[]}
  | ({kind:'view-position'}&Pose)
  | {kind:'zoom';factor:number}
  | ({kind:'slice';axis:Axis;offset:number}&Pose)

type Kind=SpreadsheetParameterRecord['kind']
type LineRole='opacity-curve'|'isovalue'|'cube'|'front-cube'|'axis-x'|'axis-y'|'axis-z'
type FillRole='distribution'|'slice-plane'
interface Line {role:LineRole;points:readonly Point[];color:string;width:number}
interface Fill {role:FillRole;points:readonly Point[];color:string}
interface Strip {bounds:Box;color:string}
interface Label {at:Point;size:number;color:string;text:string}
interface Rectangle {bounds:Box;color:string;width:number}
interface Layout {frame:Point}
interface Display {
  background:string
  plot:{bounds:Box;color:string}
  border?:Rectangle
  strips?:readonly Strip[]
  fills?:readonly Fill[]
  lines?:readonly Line[]
  overlay?:Rectangle
  label?:Label
}

export type SpreadsheetParameterInput =
  | {inputKind:'record';layout:Layout;record:SpreadsheetParameterRecord}
  | {inputKind:'display-proxy';sourceKey:string;layout:Layout&{nativeToViewport:Transform};
      record:{kind:Kind}&Readonly<Record<string,unknown>>;display:Display}

const kinds:readonly Kind[]=['color-map','opacity-map','isovalue','view-position','zoom','slice']
const lineRoles:readonly LineRole[]=['opacity-curve','isovalue','cube','front-cube','axis-x','axis-y','axis-z']
const fillRoles:readonly FillRole[]=['distribution','slice-plane']
const gray='#cfd0cf',black='#000000',white='#ffffff',yellow='#fbe21e',blue='#4f7cb6'
const axisColors=['#da3413','#95c03a','#0d3f8b'] as const
const axes=[0,1,2] as const
const identity:Transform=[1,0,0,1,0,0]
const number=(x:unknown):x is number=>typeof x==='number'&&Number.isFinite(x)
const coordinate=(x:unknown):x is number=>number(x)&&Math.abs(x)<=100_000
const positive=(x:unknown):x is number=>coordinate(x)&&x>=0.000001
const normalized=(x:unknown):x is number=>number(x)&&x>=0&&x<=1
const hex=(x:unknown):x is string=>typeof x==='string'&&/^#[a-f0-9]{6}$/i.test(x)
const point=(x:unknown):x is Point=>Array.isArray(x)&&x.length===2&&x.every(coordinate)
const box=(x:unknown):x is Box=>Array.isArray(x)&&x.length===4&&x.slice(0,2).every(coordinate)&&x.slice(2).every(positive)
const object=(x:unknown):x is Record<string,unknown>=>typeof x==='object'&&x!==null&&!Array.isArray(x)
const list=(x:unknown,min:number)=>Array.isArray(x)&&x.length>=min&&x.length<=2048
const rectangle=(x:Rectangle)=>x&&box(x.bounds)&&hex(x.color)&&positive(x.width)

function positions(series:unknown, predicate:(p:Record<string,unknown>)=>boolean) {
  return list(series,2)&&Array.isArray(series)&&series.every((p,i)=>object(p)&&normalized(p.at)&&predicate(p)&&(i===0||series[i-1].at<p.at))
}

function pose(r:Record<string,unknown>):boolean {
  return number(r.azimuth)&&number(r.elevation)&&r.elevation>=-90&&r.elevation<=90
}

function checkedRecord(input:unknown):SpreadsheetParameterRecord {
  if (object(input)) {
    let valid=false
    switch (input.kind) {
      case 'color-map': valid=positions(input.stops,p=>hex(p.color)); break
      case 'opacity-map': valid=positions(input.samples,p=>normalized(p.opacity)); break
      case 'isovalue': valid=normalized(input.value)&&list(input.distribution,1)&&
        (input.distribution as unknown[]).every(x=>number(x)&&x>=0); break
      case 'view-position': valid=pose(input); break
      case 'zoom': valid=number(input.factor)&&input.factor>=0.001&&input.factor<=1000; break
      case 'slice': valid=pose(input)&&(input.axis===0||input.axis===1||input.axis===2)&&normalized(input.offset); break
    }
    if (valid) return input as unknown as SpreadsheetParameterRecord
  }
  throw new Error('Invalid table parameter record type, value or range')
}

function checkedDisplay(d:Display):Display {
  if (!d||!hex(d.background)||!d.plot||!box(d.plot.bounds)||!hex(d.plot.color)||
    (d.border&&!rectangle(d.border))||(d.overlay&&!rectangle(d.overlay))||
    (d.strips&&!d.strips.every(s=>box(s.bounds)&&hex(s.color)))||
    (d.fills&&!d.fills.every(s=>fillRoles.includes(s.role)&&list(s.points,3)&&s.points.every(point)&&hex(s.color)))||
    (d.lines&&!d.lines.every(s=>lineRoles.includes(s.role)&&list(s.points,2)&&s.points.every(point)&&hex(s.color)&&positive(s.width)))||
    (d.label&&(!point(d.label.at)||!positive(d.label.size)||!hex(d.label.color)||!/^x[0-9]+(?:\.[0-9]+)?$/.test(d.label.text)))) {
    throw new Error('Invalid visible geometry for source table parameters')
  }
  return d
}

function linearRgb(a:string,b:string,t:number) {
  const channels=[1,3,5].map(i=>{
    const p=parseInt(a.slice(i,i+2),16),q=parseInt(b.slice(i,i+2),16)
    return Math.round(p+(q-p)*t).toString(16).padStart(2,'0')
  })
  return '#'+channels.join('')
}

function colorStrips(stops:readonly ColorStop[],[x,y,w,h]:Box):Strip[] {
  // A bounded set of strips mirrors the paper's discretely sampled transfer palette.
  const count=96, step=w/count
  let next=1
  return Array.from({length:count},(_,i)=>{
    const at=(i+0.5)/count
    while (next<stops.length-1&&at>stops[next]!.at) next++
    const low=stops[next-1]!,high=stops[next]!
    const t=Math.max(0,Math.min(1,(at-low.at)/(high.at-low.at)))
    return {bounds:[x+i*step,y,step,h],color:linearRgb(low.color,high.color,t)}
  })
}

function distributionPolygon(distribution:readonly number[],[x,y,w,h]:Box):Fill[] {
  const max=Math.max(...distribution)
  if (max===0) return []
  const step=w/distribution.length, bottom=y+h
  const top=distribution.flatMap((v,i)=>{
    const yValue=bottom-v/max*h
    return [[x+i*step,yValue],[x+(i+1)*step,yValue]] as Point[]
  })
  return [{role:'distribution',color:black,points:[[x,bottom],...top,[x+w,bottom]]}]
}

function viewingGeometry(record:Extract<SpreadsheetParameterRecord,{kind:'view-position'|'zoom'|'slice'}>,bounds:Box):Pick<Display,'lines'|'fills'|'overlay'|'label'> {
  const [x,y,w,h]=bounds
  const zoom=record.kind==='zoom'
  const [a,e]=zoom?[30,22]:[record.azimuth%360,record.elevation]
  const az=a!*Math.PI/180,el=e!*Math.PI/180
  const [cosA,sinA,cosE,sinE]=[Math.cos(az),Math.sin(az),Math.cos(el),Math.sin(el)]
  const cx=x+w*(zoom?0.30:0.5),cy=y+h*0.5, scale=Math.min(w*(zoom?0.2:0.42),h*0.62)
  const viewDepth=([vx,vy,vz]:Vector)=>(sinA*vx+cosA*vy)*cosE+vz*sinE
  const project=([vx,vy,vz]:Vector):Point=>[
    cx+(cosA*vx-sinA*vy)*scale,
    cy+((sinA*vx+cosA*vy)*sinE-vz*cosE)*scale,
  ]
  const corners:Vector[]=Array.from({length:8},(_,i)=>axes.map(axis=>((i>>axis)&1)-0.5) as unknown as Vector)
  const lines=corners.flatMap((from,i)=>axes.filter(axis=>(i&(1<<axis))===0).map((axis):Line=>{
    const to=corners[i|(1<<axis)]!
    const front=record.kind==='slice'&&(viewDepth(from)+viewDepth(to))/2>0.1
    return {role:front?'front-cube':'cube',points:[project(from),project(to)],color:white,width:h*0.018}
  }))
  if (record.kind==='slice') {
    const other=axes.filter(i=>i!==record.axis)
    const points=([[-0.5,-0.5],[0.5,-0.5],[0.5,0.5],[-0.5,0.5]] as const).map(([u,v])=>{
      const p: [number,number,number]=[0,0,0]
      p[record.axis]=record.offset-0.5
      p[other[0]!]=u
      p[other[1]!]=v
      return project(p)
    })
    return {lines,fills:[{role:'slice-plane',points,color:blue}]}
  }
  const axisRoles=['axis-x','axis-y','axis-z'] as const
  for (const axis of axes) {
    const v:[number,number,number]=[0,0,0]
    v[axis]=0.66
    lines.push({role:axisRoles[axis],points:[project([0,0,0]),project(v)],color:axisColors[axis],width:h*0.035})
  }
  if (!zoom) return {lines}
  const side=h*(0.18+0.55*record.factor/(record.factor+1.5))
  return {lines,overlay:{bounds:[cx-side/2,cy-side/2,side,side],color:yellow,width:h*0.06},
    label:{at:[x+w*0.6,cy+h*0.12],color:white,size:h*0.32,text:`x${record.factor}`}}
}

function fromRecord(record:SpreadsheetParameterRecord,[w,h]:Point):Display {
  const spatial=record.kind==='view-position'||record.kind==='zoom'||record.kind==='slice'
  const pad=Math.min(w,h)*0.055
  const view:Box=[pad,pad,w-2*pad,h-2*pad]
  const d:Display={background:gray,plot:{bounds:view,color:spatial?black:gray}}
  if (spatial) return {...d,...viewingGeometry(record,view)}
  const width=pad*0.48
  d.border={bounds:view,color:black,width}
  const [x,y,pw,ph]=view
  const inside:Box=[x+width/2,y+width/2,pw-width,ph-width]
  if (record.kind==='color-map') d.strips=colorStrips(record.stops,inside)
  if (record.kind==='opacity-map') d.lines=[{role:'opacity-curve',color:black,width,
    points:record.samples.map(p=>[inside[0]+p.at*inside[2],inside[1]+(1-p.opacity)*inside[3]])}]
  if (record.kind==='isovalue') {
    d.fills=distributionPolygon(record.distribution,inside)
    const cursor=inside[0]+record.value*inside[2]
    d.lines=[{role:'isovalue',color:yellow,width,points:[[cursor,inside[1]],[cursor,inside[1]+inside[3]]]}]
  }
  return d
}

export function spreadsheetParameterGeometry(input:SpreadsheetParameterInput) {
  const frame=input?.layout?.frame
  if (!point(frame)||!frame.every(positive)) throw new Error('Invalid table parameter viewport')
  if (input.inputKind==='record') {
    const record=checkedRecord(input.record)
    const d=fromRecord(record,frame)
    return {...d,frame,transform:identity,variant:record.kind,inputKind:input.inputKind,sourceKey:null,
      strips:d.strips??[],fills:d.fills??[],lines:d.lines??[],record}
  }
  if (input.inputKind!=='display-proxy'||typeof input.sourceKey!=='string'||!input.sourceKey||!input.record||
    !kinds.includes(input.record.kind)) throw new Error('Invalid source table parameter ID')
  const t=input.layout.nativeToViewport
  if (!Array.isArray(t)||t.length!==6||!positive(t[0])||t[1]!==0||t[2]!==0||!positive(t[3])||
    !coordinate(t[4])||!coordinate(t[5])) throw new Error('Invalid source table parameter coordinates')
  const d=checkedDisplay(input.display)
  return {...d,frame,transform:t,variant:input.record.kind,inputKind:input.inputKind,sourceKey:input.sourceKey,
    strips:d.strips??[],fills:d.fills??[],lines:d.lines??[],record:input.record}
}

export function spreadsheetParameterFromRecord(record:unknown,layout:Layout):SpreadsheetParameterInput {
  const input={inputKind:'record',record:checkedRecord(record),layout} as const
  spreadsheetParameterGeometry(input)
  return input
}
