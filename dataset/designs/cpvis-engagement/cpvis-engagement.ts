import {arcPoint} from '../_shared/mcda.ts'

type Point=readonly [number,number]
type Variant='star'|'circular'|'flower'
type Role='driver'|'navigator'|'monitor'
type Scaffold='low-control'|'medium-control'|'high-control'|'metacognitive'
type Channel='behavior'|'cognitive'|'grid'|'petal'|'stamen'|'question-guide'|'scaffold'|'collaboration'|'reference-context'|'annotation'
type Question={id:string;behavioral:number|null;cognitive:number|null;role:Role|null}
export type CPVisEngagementRecord = {
  variant:Variant
  questions:readonly Question[]
  overallCognitive?:number|null
  teacherScaffold?:Scaffold|null
  collaborationButterflies?:number|null
}

type Paint={role:Channel;fill?:string;stroke?:string;width?:number;cap?:'butt'|'round'|'square';join?:'miter'|'round'|'bevel'}
type Segment={kind:'line'|'move';to:Point}|{kind:'cubic';a:Point;b:Point;to:Point}
export type CPVisMark =
  | (Paint&{kind:'circle';at:Point;r:number})
  | (Paint&{kind:'path';at:Point;segments:readonly Segment[];closed:boolean})
  | (Paint&{kind:'text';at:Point;text:'1'|'2';size:number})

export type CPVisEngagementInput =
  | {inputKind:'record';record:CPVisEngagementRecord;layout:{frame:Point}}
  | {inputKind:'display-proxy';sourceKey:string;record:{variant:Variant}&Readonly<Record<string,unknown>>;
      layout:{frame:Point};display:{marks:readonly CPVisMark[]}}

const variants:readonly Variant[]=['star','circular','flower']
const roles:readonly Role[]=['driver','navigator','monitor']
const scaffold:Readonly<Record<Scaffold,string>>={'low-control':'#b5ca8b','medium-control':'#84b583',
  'high-control':'#4f9165','metacognitive':'#409c92'}
const petals:Readonly<Record<Role,string>>={driver:'#a0cfa1',navigator:'#afdc8d',monitor:'#a4d9b9'}
const channels:readonly Channel[]=['behavior','cognitive','grid','petal','stamen','question-guide','scaffold','collaboration','reference-context','annotation']
const golden='#fac958', neutral='#e2e3e3', green='#a0cfa1'
const finite=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n)
const coordinate=(n:unknown):n is number=>finite(n)&&Math.abs(n)<=100_000
const size=(n:unknown):n is number=>coordinate(n)&&n>1e-8
const point=(p:unknown):p is Point=>Array.isArray(p)&&p.length===2&&p.every(coordinate)
const domain=(p:unknown):p is number=>finite(p)&&p>=0&&p<=1
const nullable=(p:unknown)=>p===null||domain(p)
const hex=(p:unknown):p is string=>typeof p==='string'&&/^#[0-9a-f]{6}$/i.test(p)

function checkedRecord(input:unknown):CPVisEngagementRecord {
  const r=input as CPVisEngagementRecord|null
  if(!r||!variants.includes(r.variant)||!Array.isArray(r.questions)||r.questions.length<3||r.questions.length>24||
    !r.questions.every((q:Question)=>q&&typeof q.id==='string'&&q.id.trim().length>0&&nullable(q.behavioral)&&
      nullable(q.cognitive)&&(q.role===null||roles.includes(q.role)))||new Set(r.questions.map(q=>q.id)).size!==r.questions.length||
    (r.overallCognitive!==undefined&&!nullable(r.overallCognitive))||(r.teacherScaffold!=null&&!Object.hasOwn(scaffold,r.teacherScaffold))||
    (r.collaborationButterflies!=null&&(!Number.isInteger(r.collaborationButterflies)||r.collaborationButterflies<0||r.collaborationButterflies>8))) {
    throw new Error('Invalid question, engagement, role or collaboration data')
  }
  return r
}

function checkedMark(m:CPVisMark):boolean {
  if(!m||!channels.includes(m.role)||!point(m.at)||
    (m.fill!==undefined&&!hex(m.fill))||(m.stroke!==undefined&&(!hex(m.stroke)||!size(m.width)))||
    (m.fill===undefined&&m.stroke===undefined)||(m.cap!==undefined&&!['butt','round','square'].includes(m.cap))||
    (m.join!==undefined&&!['miter','round','bevel'].includes(m.join))) return false
  if(m.kind==='circle')return size(m.r)
  if(m.kind==='text')return (m.text==='1'||m.text==='2')&&size(m.size)
  return m.kind==='path'&&typeof m.closed==='boolean'&&Array.isArray(m.segments)&&
    m.segments.length>=1&&m.segments.length<=512&&m.segments.every((s:Segment)=>s&&point(s.to)&&
      (s.kind==='line'||s.kind==='move'||(s.kind==='cubic'&&point(s.a)&&point(s.b))))
}

export function cpvisMarkPath(m:Extract<CPVisMark,{kind:'path'}>):string {
  return `M${m.at.join(',')} ${m.segments.map(s=>s.kind==='cubic'?`C${s.a.join(',')} ${s.b.join(',')} ${s.to.join(',')}`:
    `${s.kind==='move'?'M':'L'}${s.to.join(',')}`).join(' ')}${m.closed?' Z':''}`
}

function rotate(center:Point,r:number,a:number):Point {
  const [x,y]=arcPoint(a,r)
  return [center[0]+x,center[1]+y]
}

function poly(p:readonly Point[],paint:Paint,closed=true):CPVisMark {
  return {...paint,kind:'path',at:p[0]!,segments:p.slice(1).map(to=>({kind:'line',to})),closed}
}

function circle(at:Point,r:number,fill:string,role:Channel):CPVisMark {
  return {kind:'circle',role,at,r,fill}
}

function arc(c:Point,r:number,start:number,span:number):Point[] {
  const steps=Math.max(2,Math.ceil(Math.abs(span)/3))
  return Array.from({length:steps+1},(_,i)=>rotate(c,r,start+i*span/steps))
}

function recordMarks(r:CPVisEngagementRecord,frame:Point):CPVisMark[] {
  const span=Math.min(...frame), center:Point=[frame[0]/2,frame[1]/2], radius=span*.44
  const marks:CPVisMark[]=[], sweep=360/r.questions.length
  const perQuestion=r.questions.map((q,i)=>({...q,angle:i*sweep}))
  if(r.variant==='star') {
    marks.push(poly(perQuestion.map(q=>rotate(center,radius,q.angle)),{role:'grid',stroke:'#c7d5bc',width:span*.008}))
    for(let i=0;i<perQuestion.length;i++){
      const a=perQuestion[i]!,b=perQuestion[(i+1)%perQuestion.length]!
      if(a.behavioral!==null&&b.behavioral!==null) marks.push(poly([center,rotate(center,radius*a.behavioral,a.angle),
        rotate(center,radius*b.behavioral,b.angle)],{role:'behavior',fill:a.role?petals[a.role]:green,stroke:'#ffffff',width:span*.005}))
      if(a.cognitive!==null&&b.cognitive!==null) marks.push(poly([rotate(center,radius*a.cognitive,a.angle),
        rotate(center,radius*b.cognitive,b.angle)],{role:'cognitive',stroke:golden,width:span*.007},false))
    }
    for(const q of perQuestion) if(q.cognitive!==null) marks.push(circle(rotate(center,radius*q.cognitive,q.angle),span*.012,golden,'cognitive'))
    return marks
  }
  if(r.variant==='circular') {
    for(const q of perQuestion){
      if(q.behavioral!==null&&q.behavioral>0) marks.push(poly([center,...arc(center,radius*.92*q.behavioral,q.angle,sweep)],
        {role:'behavior',fill:q.role?petals[q.role]:green,stroke:'#ffffff',width:span*.003}))
      if(q.behavioral!==null&&q.behavioral>0&&q.cognitive!==null){
        const factor=q.cognitive
        const fill='#ff'+[Math.round(247-48*factor),Math.round(232-148*factor)].map(v=>v.toString(16).padStart(2,'0')).join('')
        marks.push(poly(arc(center,radius*.92*q.behavioral+span*.012,q.angle,sweep),{role:'cognitive',stroke:fill,width:span*.035},false))
      }
    }
    return marks
  }
  for(const q of perQuestion){
    if(q.behavioral===null||q.behavioral===0) continue
    const length=Math.sqrt(q.behavioral)*radius
    const a=q.angle, tip=rotate(center,length,a), p=rotate(center,length*.68,a-sweep*.43), q2=rotate(center,length*.68,a+sweep*.43)
    marks.push({kind:'path',role:'petal',at:center,closed:true,fill:q.role?petals[q.role]:neutral,
      segments:[{kind:'cubic',a:rotate(center,length*.23,a-sweep*.24),b:p,to:tip},
        {kind:'cubic',a:q2,b:rotate(center,length*.23,a+sweep*.24),to:center}]})
  }
  if(r.overallCognitive!=null&&r.overallCognitive>0) marks.push(circle(center,span*.14*Math.sqrt(r.overallCognitive),'#ffd700','stamen'))
  if(r.teacherScaffold!=null) marks.push(poly([rotate(center,radius*.7,146),rotate(center,radius*.95,149),
    rotate(center,radius*.87,164),rotate(center,radius*.68,158)],{role:'scaffold',fill:scaffold[r.teacherScaffold]}))
  if(r.collaborationButterflies!=null){
    for(let i=0;i<r.collaborationButterflies;i++){
      const angle=24+i*41, at=rotate(center,radius*.96,angle), w=span*.023
      marks.push(poly([[at[0]-w,at[1]-w],at,[at[0]+w,at[1]-w],[at[0]+w*.52,at[1]+w],at,
        [at[0]-w*.52,at[1]+w]],{role:'collaboration',fill:'#d08d54'}))
    }
  }
  return marks
}

export function cpvisEngagementGeometry(input:CPVisEngagementInput) {
  const frame=input?.layout?.frame
  if(!point(frame)||!frame.every(size))throw new Error('Invalid engagement glyph viewport')
  if(input.inputKind==='record') {
    const record=checkedRecord(input.record)
    return {frame,variant:record.variant,marks:recordMarks(record,frame),inputKind:input.inputKind,sourceKey:null}
  }
  if(input.inputKind==='display-proxy'&&typeof input.sourceKey==='string'&&input.sourceKey.length&&variants.includes(input.record?.variant)&&
    Array.isArray(input.display?.marks)&&input.display.marks.length<=160&&input.display.marks.every(checkedMark)) {
    return {frame,variant:input.record.variant,marks:input.display.marks,inputKind:input.inputKind,sourceKey:input.sourceKey}
  }
  throw new Error('Invalid source engagement mark or provenance')
}

export function cpvisEngagementFromRecord(raw:unknown,layout:{frame:Point}):CPVisEngagementInput {
  const input={inputKind:'record',record:checkedRecord(raw),layout} as const
  cpvisEngagementGeometry(input)
  return input
}
