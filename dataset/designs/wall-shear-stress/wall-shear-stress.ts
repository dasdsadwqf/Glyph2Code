import {arcPoint} from '../_shared/mcda.ts'

type Point=readonly [number,number]
type ConfigId=1|2|3|4|5
type Variant='disk'|'flower'|'web'|'web-ribbons'
type Configuration={id:ConfigId;wss:readonly number[]}
type Disk={center:Point;r:number;color:string;configId:ConfigId;opacity:number;sample?:number;outline?:string}
type GrayRibbon={points:readonly Point[];sample:number}
type TimeRibbon={points:readonly Point[];configId:ConfigId}
type Text={text:string;at:Point;size:number;scaleX:number}

export interface WallShearStressRecord {
  /** Normalized positions in the cardiac cycle, strictly increasing. */
  times:readonly number[]
  /** The five prescribed illustrative time selections, in increasing order. */
  sampleIndices:readonly number[]
  configurations:readonly Configuration[]
}

export interface WallShearStressOptions {
  variant:Variant
  frame:Point
  /** User-supplied 95th percentile from the encompassing study, in WSS units. */
  wss95:number
  stevensExponent:number
}

interface Display {
  variant:Variant
  frame:Point
  background:string
  grayRibbons:readonly GrayRibbon[]
  grayColor:string
  timeRibbons:readonly TimeRibbon[]
  timeColor:string
  disks:readonly Disk[]
  contextText:readonly Text[]
}

export type WallShearStressInput =
  | {inputKind:'record';record:WallShearStressRecord;options:WallShearStressOptions}
  | {inputKind:'display-proxy';sourceKey:string;record:{times:null;sampleIndices:null;
      configurations:readonly {id:ConfigId;wss:null}[]};display:Display}

const variants:readonly Variant[]=['disk','flower','web','web-ribbons']
const palette:Readonly<Record<ConfigId,string>>={1:'#54b3ab',2:'#57903f',3:'#f47e1f',4:'#914a9c',5:'#8c5222'}
const background='#606161',grayColor='#8c8c8c',timeColor='#fedb95',red='#b82426'
const finite=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n)
const coordinate=(n:unknown):n is number=>finite(n)&&Math.abs(n)<=100_000
const positive=(n:unknown):n is number=>coordinate(n)&&n>0
const unit=(n:unknown):n is number=>finite(n)&&n>=0&&n<=1
const hex=(x:unknown):x is string=>typeof x==='string'&&/^#[a-f0-9]{6}$/i.test(x)
const point=(x:unknown):x is Point=>Array.isArray(x)&&x.length===2&&x.every(coordinate)
const frame=(x:unknown):x is Point=>point(x)&&x.every(positive)
const configId=(n:unknown):n is ConfigId=>typeof n==='number'&&Number.isInteger(n)&&n>=1&&n<=5
const sequence=(n:number,i:number,a:readonly number[])=>i===0||n>a[i-1]!
const vertices=(x:unknown):x is readonly Point[]=>Array.isArray(x)&&x.length>=3&&x.length<=4096&&x.every(point)

function checkedRecord(input:unknown):WallShearStressRecord {
  const r=input as WallShearStressRecord|null
  if (!r||!Array.isArray(r.times)||r.times.length<5||r.times.length>512||!r.times.every(unit)||!r.times.every(sequence)||
    !Array.isArray(r.sampleIndices)||r.sampleIndices.length!==5||
    !r.sampleIndices.every(i=>Number.isInteger(i)&&i>=0&&i<r.times.length)||!r.sampleIndices.every(sequence)||
    !Array.isArray(r.configurations)||r.configurations.length<1||r.configurations.length>5||
    !r.configurations.every(c=>c&&configId(c.id)&&Array.isArray(c.wss)&&c.wss.length===r.times.length&&
      c.wss.every((n:unknown)=>finite(n)&&n>=0))||new Set(r.configurations.map(c=>c.id)).size!==r.configurations.length) {
    throw new Error('Invalid configuration, cycle position or five time samples')
  }
  return r
}

function checkedDisplay(d:Display):Display {
  if (!d||!variants.includes(d.variant)||!frame(d.frame)||![d.background,d.grayColor,d.timeColor].every(hex)||
    !Array.isArray(d.disks)||d.disks.length>25||!d.disks.every(s=>configId(s.configId)&&point(s.center)&&positive(s.r)&&
      hex(s.color)&&unit(s.opacity)&&(s.outline===undefined||hex(s.outline))&&
      (s.sample===undefined||(Number.isInteger(s.sample)&&s.sample>=0&&s.sample<5)))||
    !Array.isArray(d.grayRibbons)||d.grayRibbons.length>25||!d.grayRibbons.every(s=>vertices(s.points)&&Number.isInteger(s.sample)&&s.sample>=0&&s.sample<5)||
    !Array.isArray(d.timeRibbons)||d.timeRibbons.length>5||!d.timeRibbons.every(s=>vertices(s.points)&&configId(s.configId))||
    !Array.isArray(d.contextText)||d.contextText.length>16||!d.contextText.every(t=>typeof t.text==='string'&&
      /^[a-zA-Z0-9 ]{1,12}$/.test(t.text)&&point(t.at)&&positive(t.size)&&positive(t.scaleX))) {
    throw new Error('Invalid printed position, color or scale mark')
  }
  return d
}

function offset(center:Point,r:number,degrees:number):Point {
  const [x,y]=arcPoint(degrees,r)
  return [center[0]+x,center[1]+y]
}

function fromRecord(r:WallShearStressRecord,o:WallShearStressOptions):Display {
  if (!o||!variants.includes(o.variant)||!frame(o.frame)||!finite(o.wss95)||o.wss95<=0||
    !finite(o.stevensExponent)||o.stevensExponent<=0) throw new Error('Invalid zoom level, viewport, 95th percentile or Stevens exponent')
  const {variant}=o
  const center:Point=[o.frame[0]/2,o.frame[1]/2], span=Math.min(...o.frame)
  const radius=(value:number,max:number)=>max*Math.pow(Math.min(1,value/o.wss95),o.stevensExponent)
  const d:Display={variant,frame:o.frame,background,grayColor,timeColor,disks:[],grayRibbons:[],timeRibbons:[],contextText:[]}
  const maxima=r.configurations.map(c=>({id:c.id,value:Math.max(...c.wss)}))
  if (variant==='disk'||variant==='flower') {
    const byWss=[...maxima].sort((a,b)=>a.value-b.value||a.id-b.id)
    const top=byWss.at(-1)!
    const values=variant==='disk'?[top]:byWss
    d.disks=values.filter(c=>c.value>0).map(c=>({configId:c.id,
      center:variant==='disk'?center:offset(center,span*.17,maxima.findIndex(x=>x.id===c.id)*360/maxima.length),
      r:radius(c.value,span*(variant==='disk'?.42:.25)),color:palette[c.id],opacity:variant==='disk'?1:.8,
      outline:variant==='disk'&&c.value>o.wss95?red:undefined}))
    return d
  }
  const axisAngle=(i:number)=>i*360/r.configurations.length
  const position=(t:number)=>span*(.08+.35*t)
  d.disks=r.configurations.flatMap((c,i)=>r.sampleIndices.flatMap((index,sample)=>c.wss[index]!>0?
    [{configId:c.id,center:offset(center,position(r.times[index]!),axisAngle(i)),
      r:radius(c.wss[index]!,span*.067),color:palette[c.id],opacity:1,sample}]:[]))
  const neighbors=r.configurations.length<2?0:r.configurations.length===2?1:r.configurations.length
  d.grayRibbons=r.sampleIndices.flatMap((index,sample)=>Array.from({length:neighbors},(_,i)=>{
    const at=position(r.times[index]!), width=span*.008
    const a=axisAngle(i),b=axisAngle(i+1)
    return {sample,points:[offset(center,at-width,a),offset(center,at+width,a),offset(center,at+width,b),offset(center,at-width,b)]}
  }))
  if (variant==='web-ribbons') {
    d.timeRibbons=r.configurations.flatMap((c,i)=>{
      if (!c.wss.some(n=>n>0)) return []
      const angle=axisAngle(i)
      const positions=r.times.map(t=>offset(center,position(t),angle))
      const side=(s:number)=>positions.map((p,i)=>offset(p,s*radius(c.wss[i]!,span*.028),angle+90))
      return [{configId:c.id,points:[...side(1),...side(-1).reverse()]}]
    })
  }
  return d
}

export function wallShearStressGeometry(input:WallShearStressInput) {
  if (input?.inputKind==='record') return {...fromRecord(checkedRecord(input.record),input.options),sourceKey:null,inputKind:input.inputKind}
  if (input?.inputKind==='display-proxy'&&typeof input.sourceKey==='string'&&input.sourceKey.length) {
    return {...checkedDisplay(input.display),sourceKey:input.sourceKey,inputKind:input.inputKind}
  }
  throw new Error('Invalid wall shear stress glyph input type')
}

export function wallShearStressFromRecord(raw:unknown,options:WallShearStressOptions):WallShearStressInput {
  const input={inputKind:'record',record:checkedRecord(raw),options} as const
  wallShearStressGeometry(input)
  return input
}
