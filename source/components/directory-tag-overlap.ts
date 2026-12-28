import type {TagOverlapPublicationProfile} from './directory-tag-publication'

type Pair=readonly [number,number]
type Box=readonly [number,number,number,number]
type Affine=readonly [number,number,number,number,number,number]
type Count=number|null
type Tags=readonly [string,string]
type Denominator='tagged'|'dominant-tag'|'all-images'
interface Rect {box:Box;color:string}
interface ContextLabel {text:string;baseline:Pair;fontSize:number;width:number;color:string}
interface Counts {firstOnly:Count;secondOnly:Count;both:Count;neither:Count}
export interface TagOverlapRecordInput {
  inputKind:'record'
  record:Counts & {tags:Tags}
  layout:{frame:Pair;colors:Tags;denominator:Denominator;mapping:'area'|'side';tieBreak:'first'|'second';outerBox?:Box}
}
export interface TagOverlapDisplayInput {
  inputKind:'display-proxy'
  sourceKey:string
  record:{tags:Tags;firstOnly:null;secondOnly:null;both:null;neither:null}
  layout:{frame:Pair;nativeToViewport:Affine}
  display:{dominant:0|1;outer:Rect;inner:Rect|null;context:readonly Rect[];label:ContextLabel|null;background:string}
  publication?:TagOverlapPublicationProfile
}
export type DirectoryTagInput=TagOverlapDisplayInput|TagOverlapRecordInput

const rgb=/^#[0-9a-f]{6}$/i
const vector=(value:unknown,size:number):value is readonly number[]=>
  Array.isArray(value)&&value.length===size&&value.every(Number.isFinite)
const isCount=(v:unknown):v is Count=>v===null||typeof v==='number'&&Number.isSafeInteger(v)&&v>=0
const validBox=(b:Box)=>vector(b,4)&&b[2]>0&&b[3]>0

function inset([x,y,w,h]:Box,scale:number):Box {
  return [x+w*(1-scale)/2,y+h*(1-scale)/2,w*scale,h*scale]
}

function fromRecord(input:TagOverlapRecordInput) {
  const {tags,firstOnly,secondOnly,both,neither}=input.record
  const {frame,colors,denominator,mapping,tieBreak}=input.layout
  if(![firstOnly,secondOnly,both,neither].every(isCount)) throw new Error('Counts must be nonnegative integers or null.')
  if(!['tagged','dominant-tag','all-images'].includes(denominator)||!['area','side'].includes(mapping)||
      !['first','second'].includes(tieBreak)||!Array.isArray(colors)||colors.length!==2||!colors.every(c=>rgb.test(c))) {
    throw new Error('Choose an explicit denominator, size transfer, tie policy and two RGB tag colors.')
  }
  const bounds=input.layout.outerBox??[frame[0]*.13,frame[1]*.13,frame[0]*.74,frame[1]*.74] as const
  if(!validBox(bounds)) throw new Error('The outer rectangle must have positive size.')
  const empty=firstOnly===0&&secondOnly===0&&both===0
  const knownTag=firstOnly!==null&&secondOnly!==null&&(firstOnly+secondOnly>0||both!==null&&both>0)
  const winner=knownTag?(firstOnly>secondOnly||firstOnly===secondOnly&&tieBreak==='first'?0:1):null
  const tagged=firstOnly===null||secondOnly===null||both===null?null:firstOnly+secondOnly+both
  const total=tagged===null||neither===null?null:tagged+neither
  const winnerOnly=winner===0?firstOnly:winner===1?secondOnly:null
  const dominantTotal=winnerOnly===null||both===null?null:winnerOnly+both
  const base=denominator==='tagged'?tagged:denominator==='dominant-tag'?dominantTotal:total
  const ratio=both===null||base===null||base===0?null:both/base
  const outer=winner===null?null:{box:bounds,color:colors[winner]}
  const inner=winner===null||ratio===null||ratio===0?null:{box:inset(bounds,mapping==='area'?Math.sqrt(ratio):ratio),color:colors[1-winner]}
  return {outer,inner,ratio,dominant:winner===null?null:tags[winner],overlapTag:inner&&winner!==null?tags[1-winner]:null,
    empty,context:[] as readonly Rect[],label:null,background:'#000000'}
}

function fromDisplay(input:TagOverlapDisplayInput) {
  const {record,display}=input
  const {firstOnly,secondOnly,both,neither,tags}=record
  if(!input.sourceKey||[firstOnly,secondOnly,both,neither].some(n=>n!==null)) throw new Error('Published counts are unknown.')
  const {nativeToViewport:m}=input.layout
  if(!vector(m,6)||m[0]*m[3]===m[1]*m[2]) throw new Error('Expected an invertible source transform.')
  if(![0,1].includes(display.dominant)||!rgb.test(display.background)||
      ![display.outer,...(display.inner?[display.inner]:[]),...display.context].every(rect=>validBox(rect.box)&&rgb.test(rect.color))) {
    throw new Error('Invalid observed tag rectangle.')
  }
  const label=display.label
  if(label&&(!label.text.trim()||!vector(label.baseline,2)||!Number.isFinite(label.fontSize)||label.fontSize<=0||
      !Number.isFinite(label.width)||label.width<=0||!rgb.test(label.color))) throw new Error('Invalid observed source label.')
  return {...display,ratio:null,dominant:tags[display.dominant],overlapTag:display.inner?tags[1-display.dominant]:null,empty:false}
}

export function directoryTagGeometry(input:DirectoryTagInput) {
  const {frame}=input.layout
  const {tags}=input.record
  if(!vector(frame,2)||frame.some(v=>v<=0)||!Array.isArray(tags)||tags.length!==2||
      tags.some(t=>typeof t!=='string'||!t.trim())||tags[0]===tags[1]) throw new Error('Expected a positive frame and two distinct named tags.')
  const source=input.inputKind==='display-proxy'
  const g=source?fromDisplay(input):fromRecord(input)
  const transform:Affine=source?input.layout.nativeToViewport:[1,0,0,1,0,0]
  return {...g,frame,transform,sourceKey:source?input.sourceKey:undefined,inputKind:input.inputKind}
}
