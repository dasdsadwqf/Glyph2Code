type Point=readonly [number,number]
type Transform=readonly [number,0,0,number,number,number]
type Role='arrival'|'influence'
type Sample={tau:number;velocity:Point;influenceOffset:Point|null}
type Slice={x:number;lowY:number;highY:number;color:string}
type Ribbon={role:Role;sections:readonly Slice[]}
type Segment={role:Role;from:Point;to:Point;width:number;color:string}
type CoverageLayer={opacity:number;points:readonly Point[]}
type RibbonProfile={role:Role;stops:readonly {x:number;rgb:string}[];layers:readonly CoverageLayer[]}
type Shape={role:Role;points:readonly Point[];stops:readonly {at:number;color:string}[];x1:number;x2:number;
  profile?:readonly CoverageLayer[]}

export interface ArrivalVelocityRecord {
  particleDiameterMicrometers:number
  samples:readonly Sample[]
}

export interface ArrivalVelocityOptions {
  frame:Point
  maxVelocity:number
  /** Pixels per supplied spatial unit, independent of the velocity normalization. */
  spaceScale:number
  /** Velocity change rate that maps to one before the convergence transfer. */
  velocityChangeScale:number
}

interface SourceDisplay {
  frame:Point
  nativeToViewport:Transform
  center:Point
  radius:number
  originRadius:number
  fieldColor:string
  originColor:string
  background:string
  ribbons:readonly Ribbon[]
  ribbonProfiles?:readonly RibbonProfile[]
}

export type ArrivalVelocityInput =
  | {inputKind:'record';record:ArrivalVelocityRecord;options:ArrivalVelocityOptions}
  | {inputKind:'display-proxy';sourceKey:string;record:{particleDiameterMicrometers:number;samples:null;maxVelocity:null};display:SourceDisplay}

const identity:Transform=[1,0,0,1,0,0]
const colors:Record<Role,readonly [string,string]>={arrival:['#ffdab8','#a84d0b'],influence:['#a0d0ec','#073574']}
const finite=(v:unknown):v is number=>typeof v==='number'&&Number.isFinite(v)
const coordinate=(v:unknown):v is number=>finite(v)&&Math.abs(v)<=1_000_000
const positive=(v:unknown):v is number=>coordinate(v)&&v>=1e-9
const point=(v:unknown):v is Point=>Array.isArray(v)&&v.length===2&&v.every(coordinate)
const frame=(v:unknown):v is Point=>point(v)&&v.every(positive)
const hex=(v:unknown):v is string=>typeof v==='string'&&/^#[0-9a-f]{6}$/i.test(v)
const profileOpacity=[.25,.5,1] as const

function checkedProfiles(profiles:readonly RibbonProfile[]) {
  if(!Array.isArray(profiles)||profiles.length!==2||new Set(profiles.map(p=>p?.role)).size!==2||
    !profiles.every((p:RibbonProfile)=>p&&(p.role==='arrival'||p.role==='influence')&&Array.isArray(p.stops)&&
      p.stops.length>=2&&p.stops.length<=17&&p.stops.every((s:{x:number;rgb:string},i,a)=>s&&coordinate(s.x)&&
        hex(s.rgb)&&(i===0||s.x>a[i-1]!.x))&&Array.isArray(p.layers)&&p.layers.length===profileOpacity.length&&
      p.layers.every((l:CoverageLayer,i)=>l&&l.opacity===profileOpacity[i]&&Array.isArray(l.points)&&
        l.points.length>=4&&l.points.length<=512&&l.points.every(point)))) throw new Error('Invalid source curve overlay outline')
}

function checkedRecord(raw:unknown):ArrivalVelocityRecord {
  const r=raw as ArrivalVelocityRecord|null
  if(!r||!positive(r.particleDiameterMicrometers)||!Array.isArray(r.samples)||r.samples.length<2||r.samples.length>2048||
    !r.samples.every((s,i,a)=>s&&coordinate(s.tau)&&s.tau>=0&&(i===0||s.tau-a[i-1]!.tau>=1e-9)&&point(s.velocity)&&
      (s.influenceOffset===null||point(s.influenceOffset)))) throw new Error('Invalid particle size, arrival speed, time order or spatial offset')
  return r
}

function checkedDisplay(d:SourceDisplay):SourceDisplay {
  const t=d?.nativeToViewport
  if(!d||!frame(d.frame)||!point(d.center)||!positive(d.radius)||!positive(d.originRadius)||d.originRadius>d.radius||
    ![d.fieldColor,d.originColor,d.background].every(hex)||!Array.isArray(t)||t.length!==6||!positive(t[0])||!positive(t[3])||
    t[1]!==0||t[2]!==0||!coordinate(t[4])||!coordinate(t[5])||!Array.isArray(d.ribbons)||d.ribbons.length!==2||
    new Set(d.ribbons.map(r=>r?.role)).size!==2||!d.ribbons.every((r:Ribbon)=>r&&(r.role==='arrival'||r.role==='influence')&&
      Array.isArray(r.sections)&&r.sections.length>=2&&r.sections.length<=1024&&r.sections.every((s:Slice,i,a)=>s&&coordinate(s.x)&&coordinate(s.lowY)&&
        coordinate(s.highY)&&s.highY>s.lowY&&hex(s.color)&&(i===0||s.x>a[i-1]!.x)))) throw new Error('Invalid source speed domain or curve section')
  if(d.ribbonProfiles!==undefined) checkedProfiles(d.ribbonProfiles)
  return d
}

function mix([light,dark]:readonly [string,string],amount:number) {
  return '#'+[1,3,5].map(i=>{
    const a=parseInt(light.slice(i,i+2),16), b=parseInt(dark.slice(i,i+2),16)
    return Math.round(a+(b-a)*amount).toString(16).padStart(2,'0')
  }).join('')
}

function shape(r:Ribbon,profile?:RibbonProfile):Shape {
  const points=[...r.sections.map(s=>[s.x,s.lowY] as Point),...r.sections.map(s=>[s.x,s.highY] as Point).reverse()]
  if(profile){
    const x1=profile.stops[0]!.x,x2=profile.stops.at(-1)!.x
    return {role:r.role,x1,x2,points,stops:profile.stops.map(s=>({at:(s.x-x1)/(x2-x1),color:s.rgb})),profile:profile.layers}
  }
  const x1=r.sections[0]!.x,x2=r.sections.at(-1)!.x
  return {role:r.role,x1,x2,points,
    stops:r.sections.map(s=>({at:(s.x-x1)/(x2-x1),color:s.color}))}
}

function recordGeometry(record:ArrivalVelocityRecord,o:ArrivalVelocityOptions) {
  if(!o||!frame(o.frame)||!positive(o.maxVelocity)||!positive(o.spaceScale)||!positive(o.velocityChangeScale)) {
    throw new Error('Invalid viewport, speed limit, spatial scale or speed change scale')
  }
  if (record.samples.some(sample => Math.hypot(...sample.velocity) > o.maxVelocity * (1 + 1e-12))) {
    throw new Error('Speed exceeds the speed circle display limit')
  }
  const center:Point=[o.frame[0]/2,o.frame[1]/2],radius=Math.min(...o.frame)*.464
  const project=([x,y]:Point,scale:number):Point=>[center[0]+x*scale,center[1]-y*scale]
  const scale=radius/o.maxVelocity, segments:Segment[]=[]
  const add=(role:Role,from:Point,to:Point,convergence:number)=>{
    if(!from.every(finite)||!to.every(finite)) throw new Error('Projection exceeds coordinate range')
    if(from[0]===to[0]&&from[1]===to[1]) return
    segments.push({role,from,to,width:radius*(.012+.039*convergence),color:mix(colors[role],convergence)})
  }
  for(let i=1;i<record.samples.length;i++){
    const a=record.samples[i-1]!,b=record.samples[i]!
    const rate=Math.hypot(b.velocity[0]-a.velocity[0],b.velocity[1]-a.velocity[1])/(b.tau-a.tau)/o.velocityChangeScale
    // The norm of the finite-difference derivative is the scalar rate for new input.
    const convergence=1/(1+rate)
    add('arrival',project(a.velocity,scale),project(b.velocity,scale),convergence)
    if(a.influenceOffset&&b.influenceOffset) add('influence',project(a.influenceOffset,o.spaceScale),project(b.influenceOffset,o.spaceScale),convergence)
  }
  return {frame:o.frame,transform:identity,center,radius,originRadius:radius*.031,fieldColor:'#e6e6e6',originColor:'#cccccc',
    background:'#ffffff',segments,ribbons:[] as Shape[]}
}

export function arrivalVelocityGeometry(input:ArrivalVelocityInput) {
  if(input?.inputKind==='record') {
    const record=checkedRecord(input.record)
    return {...recordGeometry(record,input.options),sourceKey:null,inputKind:input.inputKind,
      particleDiameterMicrometers:record.particleDiameterMicrometers}
  }
  if(input?.inputKind==='display-proxy'&&typeof input.sourceKey==='string'&&input.sourceKey.length&&
      positive(input.record?.particleDiameterMicrometers)) {
    const d=checkedDisplay(input.display)
    const ribbons=d.ribbons.map(r=>shape(r,d.ribbonProfiles?.find(p=>p.role===r.role)))
    return {...d,transform:d.nativeToViewport,segments:[] as Segment[],ribbons,sourceKey:input.sourceKey,
      inputKind:input.inputKind,particleDiameterMicrometers:input.record.particleDiameterMicrometers}
  }
  throw new Error('Invalid arrival velocity glyph input type')
}

export function arrivalVelocityFromRecord(raw:unknown,options:ArrivalVelocityOptions):ArrivalVelocityInput {
  const input={inputKind:'record',record:checkedRecord(raw),options} as const
  arrivalVelocityGeometry(input)
  return input
}
