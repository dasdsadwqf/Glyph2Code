import {fanSector} from '../_shared/biofabric-motif.ts'

type Pair=readonly [number,number]
type Affine=readonly [number,number,number,number,number,number]
type Count=number|null
type ArcRole='neutral'|'gain'|'loss'
interface Arc {role:ArcRole;start:number;sweep:number;color:string}
interface Dot {center:Pair;radius:number;color:string}
interface Counts {current:Count;previous:Count;maximum:Count}

export interface VehicleMatchRecordInput {
  inputKind:'record'
  record:Counts
  layout:{frame:Pair;fillColors:readonly [string,string]}
}
export interface VehicleMatchDisplayInput {
  inputKind:'display-proxy'
  sourceKey:string
  record:{current:null;previous:null;maximum:null}
  layout:{frame:Pair;nativeToViewport:Affine}
  display:{center:Pair;outerRadius:number;innerRadius:number;diskFill:string;trackFill:string;
    trackRole:'track'|'loss';arcs:readonly Arc[];dot:Dot|null;change:'gain'|'loss'}
}
export type VehicleMatchInput=VehicleMatchRecordInput|VehicleMatchDisplayInput

const rgb=/^#[0-9a-f]{6}$/i
const valid=(a:unknown,n:number):a is readonly number[]=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite)
const positive=(v:number)=>Number.isFinite(v)&&v>0
const isCount=(v:unknown):v is Count=>v===null||typeof v==='number'&&Number.isSafeInteger(v)&&v>=0
const colors={neutral:'#3c3c3c',gain:'#069506',loss:'#f17b7b'}

function colorRamp([a,b]:VehicleMatchRecordInput['layout']['fillColors'],value:number) {
  return '#'+[1,3,5].map(i=>{
    const left=Number.parseInt(a.slice(i,i+2),16),right=Number.parseInt(b.slice(i,i+2),16)
    return Math.round(left+(right-left)*value).toString(16).padStart(2,'0')
  }).join('')
}

function fromRecord(input:VehicleMatchRecordInput) {
  const {current,previous,maximum}=input.record
  if(![current,previous,maximum].every(isCount)) throw new Error('Match counts require known nonnegative integers or null.')
  if(current!==null&&maximum!==null&&current>maximum) throw new Error('The current count exceeds the maximum.')
  const {frame,fillColors}=input.layout
  if(!Array.isArray(fillColors)||fillColors.length!==2||!fillColors.every(c=>rgb.test(c))) throw new Error('Specify two RGB endpoints for the count scale.')
  const center:Pair=[frame[0]/2,frame[1]/2]
  const outerRadius=Math.min(...frame)*.40
  const innerRadius=outerRadius*.825
  const currentShare=current===null||maximum===null?null:maximum===0?0:current/maximum
  const change=current===null||previous===null?'unknown':current>previous?'gain':current<previous?'loss':'unchanged'
  const overflow=current!==null&&previous!==null&&maximum!==null&&previous>maximum
  const arcs:Arc[]=[]
  if(current!==null&&maximum!==null&&maximum>0) {
    const stable=previous===null?current:Math.min(previous,current)
    const append=(role:ArcRole,start:number,count:number)=>{
      if(count>0) arcs.push({role,start,sweep:360*(count/maximum),color:colors[role]})
    }
    const stableEnd=-90+360*(stable/maximum)
    append('neutral',-90,stable)
    if(change==='gain') append('gain',stableEnd,current-stable)
    if(change==='loss'&&previous!==null) append('loss',stableEnd,Math.min(maximum-current,previous-current))
  }
  const dot:Dot|null=overflow?{radius:outerRadius*.248,center:[center[0],center[1]-outerRadius*.91],color:colors.loss}:null
  return {center,outerRadius,innerRadius,arcs,change,overflow,dot,currentShare,
    diskFill:currentShare===null?'#eeeeee':colorRamp(fillColors,currentShare),trackFill:'#c8c8c8',trackRole:'track' as const}
}

function fromDisplay(input:VehicleMatchDisplayInput) {
  if(!input.sourceKey||Object.values(input.record).some(v=>v!==null)) throw new Error('Original match counts and maximum are unknown.')
  const {nativeToViewport:m}=input.layout
  if(!valid(m,6)||m[0]*m[3]===m[1]*m[2]) throw new Error('Expected an invertible source placement.')
  const d=input.display
  if(!valid(d.center,2)||!positive(d.innerRadius)||!positive(d.outerRadius)||d.outerRadius<=d.innerRadius||
      !rgb.test(d.diskFill)||!rgb.test(d.trackFill)||!['track','loss'].includes(d.trackRole)||!['gain','loss'].includes(d.change)||
      !d.arcs.every(a=>['neutral','gain','loss'].includes(a.role)&&Number.isFinite(a.start)&&positive(a.sweep)&&a.sweep<=360&&rgb.test(a.color))||
      d.dot&&(!valid(d.dot.center,2)||!positive(d.dot.radius)||!rgb.test(d.dot.color))) throw new Error('Invalid measured disk, arc, or overflow indicator.')
  return {...d,currentShare:null,overflow:d.dot!==null}
}

export function vehicleMatchGeometry(input:VehicleMatchInput) {
  const {frame}=input.layout
  if(!valid(frame,2)||frame.some(n=>n<=0)) throw new Error('Expected a positive frame.')
  const source=input.inputKind==='display-proxy'
  const g=source?fromDisplay(input):fromRecord(input)
  const transform:Affine=source?input.layout.nativeToViewport:[1,0,0,1,0,0]
  const arcs=g.arcs.map(a=>({...a,d:a.sweep>=360?'':fanSector(g.outerRadius,a.start,a.sweep)}))
  return {...g,arcs,frame,transform,inputKind:input.inputKind,sourceKey:source?input.sourceKey:undefined}
}
