import {radialSector} from '../_shared/rnnvis.ts'
import {polar} from '../_shared/smartadp.ts'

type Pair=readonly [number,number]
type Triple<T>=readonly [T,T,T]
type Mode='split'|'radial-sign'|'shade-sign'
type Affine=readonly [number,number,number,number,number,number]
const fields=['median','standardDeviation','interquartileRange','priceCorrelation','promotionCorrelation','seasonCorrelation'] as const
type Field=typeof fields[number]
type Part={slot:number;field?:Field;role:'track'|'value';inner:number;outer:number;start:number;sweep:number;color:string}
type Separator={angle:number;inner:number;outer:number;width:number;color:string}
type Label={text:string;at:Pair;size:number;color:string;role:'field'|'panel'}
type Display={center:Pair;parts:readonly Part[];separators?:readonly Separator[];labels?:readonly Label[];background?:string}

export type PromotionStatisticsRecordInput={
  inputKind:'record'; record:{productId:string|null;sales:Triple<number|null>;correlations:Triple<number|null>};
  layout:{frame:Pair;mode:Mode;salesDomains:Triple<Pair>};
}
export type PromotionStatisticsInput=PromotionStatisticsRecordInput|{
  inputKind:'display-proxy';sourceKey:string;record:{productId:null;sales:null;correlations:null};
  layout:{frame:Pair;mode:Mode;nativeToViewport:Affine};display:Display;
}

const colors=['#bcaaa4','#ef9a9a','#b39ddb','#5d99c6','#779f9e','#94af76'] as const
const pale=['#efdcd5','#ffcccb','#e6ceff','#deeffd','#e7ecee','#eef6e4'] as const
const dark=['#846963','#bc4c4c','#7659a6','#396e9a','#4f7675','#627c44'] as const
const toRad=(degrees:number)=>degrees*Math.PI/180
const finite=(n:number)=>Number.isFinite(n)
const isHex=(color:string)=>/^#[0-9a-f]{6}$/i.test(color)

function sourceDisplay(input:Extract<PromotionStatisticsInput,{inputKind:'display-proxy'}>) {
  const {record,display,layout}=input
  if (!input.sourceKey||record.productId!==null||record.sales!==null||record.correlations!==null) {
    throw new Error('Original promotion statistics are unavailable')
  }
  if (layout.nativeToViewport.length!==6||layout.nativeToViewport.some(n=>!finite(n))||
      layout.nativeToViewport[0]*layout.nativeToViewport[3]===layout.nativeToViewport[1]*layout.nativeToViewport[2]||
      display.center.length!==2||display.center.some(n=>!finite(n))) throw new Error('Invalid source transform')
  for (const p of display.parts) {
    if (!Number.isInteger(p.slot)||p.slot<0||p.slot>=fields.length||
        (p.field!==undefined&&(layout.mode!=='split'||p.field!==fields[p.slot]))||
        (p.role!=='track'&&p.role!=='value')||[p.inner,p.outer,p.start,p.sweep].some(n=>!finite(n))||
        p.inner<=0||p.outer<=p.inner||p.sweep<=0||p.sweep>180||!isHex(p.color)) throw new Error('Invalid observed sector')
  }
  for (const {angle,inner,outer,width,color} of display.separators??[]) {
    if ([angle,inner,outer,width].some(n=>!finite(n))||inner<0||outer<=inner||width<=0||!isHex(color)) throw new Error('Invalid observed separator')
  }
  for (const l of display.labels??[]) {
    const expected=l.role==='field'&&layout.mode==='split'?/^[A-F]$/:l.role==='panel'?/^\([bc]\)$/:null
    if (!expected?.test(l.text)||l.at.length!==2||l.at.some(n=>!finite(n))||!finite(l.size)||l.size<=0||!isHex(l.color)) {
      throw new Error('Invalid observed field label')
    }
  }
  if (display.background!==undefined&&!isHex(display.background)) throw new Error('Invalid source background')
  return display
}

function normalize(input:PromotionStatisticsRecordInput){
  const {record,layout}=input
  if (record.sales.length!==3||record.correlations.length!==3||layout.salesDomains.length!==3) throw new Error('Expected six promotion fields')
  const sales=record.sales.map((value,slot)=>{
    const [lo,hi]=layout.salesDomains[slot]
    if (!finite(lo)||!finite(hi)||lo<0||hi<=lo) throw new Error('Invalid sales domain')
    if (value===null) return null
    if (!finite(value)||value<0) throw new Error('Invalid sales statistic')
    return Math.max(0,Math.min(1,(value-lo)/(hi-lo)))
  })
  if (record.correlations.some(value=>value!==null&&(!finite(value)||Math.abs(value)>1))) throw new Error('Invalid correlation')
  return [...sales,...record.correlations]
}

function recordDisplay(input:PromotionStatisticsRecordInput,normalized:(number|null)[]):Display {
  const {frame,mode}=input.layout
  const center:Pair=[frame[0]/2,frame[1]/2]
  const radius=Math.min(...frame)*.44
  const parts:Part[]=[]
  normalized.forEach((value,slot)=>{
    const outerStart=-90+slot*60
    const add=(role:Part['role'],inner:number,outer:number,start:number,sweep:number,color:string)=>{
      parts.push({slot,field:fields[slot],role,inner,outer,start,sweep,color})
    }
    if (mode==='split'&&slot>=3) {
      const inner=radius*(.23+(slot-3)*.26)
      const outer=inner+radius*.20
      add('track',inner,outer,90,180,pale[slot])
      if (value) add('value',inner,outer,180+Math.min(0,value)*90,Math.abs(value)*90,colors[slot])
    } else if (mode==='radial-sign') {
      const base=radius*.62
      add('track',base,radius,outerStart,60,pale[slot])
      if (value) add('value',base+Math.min(0,value)*radius*.42,base+Math.max(0,value)*radius*.38,outerStart,60,colors[slot])
    } else if (value) {
      const inner=radius*.25
      const color=mode==='shade-sign'?(value<0?dark[slot]:pale[slot]):colors[slot]
      add('value',inner,inner+radius*.75*Math.abs(value),outerStart,60,color)
    }
  })
  const count=mode==='split'?4:6
  const separators=Array.from({length:count},(_,i)=>({angle:-90+i*60,inner:0,outer:radius,width:radius*.025,color:'#ffffff'}))
  return {center,parts,separators}
}

export function promotionStatisticsGeometry(input:PromotionStatisticsInput) {
  const {mode,frame}=input.layout
  if (frame.length!==2||frame.some(n=>!finite(n)||n<=0)||!['split','radial-sign','shade-sign'].includes(mode)) {
    throw new Error('Invalid promotion statistics layout')
  }
  const isSource=input.inputKind==='display-proxy'
  const normalized=isSource?null:normalize(input)
  const display=isSource?sourceDisplay(input):recordDisplay(input,normalized!)
  return {
    inputKind:input.inputKind,sourceKey:isSource?input.sourceKey:undefined,mode,frame,normalized,
    transform:isSource?input.layout.nativeToViewport:[1,0,0,1,0,0],center:display.center,
    background:display.background??'#ffffff',labels:display.labels??[],
    parts:display.parts.map(p=>({...p,d:radialSector(toRad(p.start),toRad(p.sweep),p.inner,p.outer)})),
    separators:(display.separators??[]).map(s=>({...s,from:polar(0,0,s.inner,s.angle),to:polar(0,0,s.outer,s.angle)})),
  }
}
