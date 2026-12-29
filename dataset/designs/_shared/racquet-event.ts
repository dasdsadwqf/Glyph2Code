import {arcPoint} from './mcda.ts'

type Point=readonly [number,number]
type Box=readonly [number,number,number,number]
type Transform=readonly [number,0,0,number,number,number]
type TennisTechnique='serve'|'offensive'|'defensive'|'control'|'other'
type BadmintonTechnique='service'|'forecourt'|'backcourt'|'midfield'|'other'
type PoseSlot=0|1|2|3
type Variant=RacquetEventRecord['variant']
type LeaderRole='ballPos'|'strikeTech'|'strikePose'|'speed'|'height'|'playerPos'|'grip'

export type RacquetEventRecord =
  | {variant:'tennis-hit';ballPos:Point;strikePose:PoseSlot;strikeTech:TennisTechnique}
  | {variant:'badminton-flight';speed:number;height:number;strikeTech:BadmintonTechnique}
  | {variant:'badminton-grip';playerPos:'left'|'right';grip:'forehand'|'backhand';strikeTech:BadmintonTechnique}

export interface RacquetEventOptions {
  frame:Point
  heightCuts?:readonly [number,number]
  speedCuts?:readonly number[]
}

type Ring={center:Point;radius:number;width:number;start:number;sweep:number;gaps:Point;track:string;active:string}
type Cell={bounds:Box;active:boolean}
type Technique=({shape:'circle';center:Point;radius:number}|{shape:'polyline';points:readonly Point[];closed:boolean})&{width:number}
type Leader={role:LeaderRole;points:readonly Point[];dotRadius:number;width:number}

interface Display {
  outer:Ring
  matrix:readonly Cell[]
  technique:readonly Technique[]
  heightBar:Box|null
  leaders:readonly Leader[]
  colors:{background:string;technique:string;leader:string;cell:string;selected:string}
}

export type RacquetEventInput =
  | {inputKind:'record';record:RacquetEventRecord;options:RacquetEventOptions}
  | {inputKind:'display-proxy';sourceKey:string;record:{variant:Variant}&Readonly<Record<string,unknown>>;
      layout:{frame:Point;nativeToViewport:Transform};display:Display}

const identity:Transform=[1,0,0,1,0,0]
const variants:readonly Variant[]=['tennis-hit','badminton-flight','badminton-grip']
const tennis:readonly TennisTechnique[]=['serve','offensive','defensive','control','other']
const badminton:readonly BadmintonTechnique[]=['service','forecourt','backcourt','midfield','other']
const roles:readonly LeaderRole[]=['ballPos','strikeTech','strikePose','speed','height','playerPos','grip']
const colors={background:'#ffffff',technique:'#2d2d2d',leader:'#666666',cell:'#e8e8e8',selected:'#959595'}
const finite=(n:unknown):n is number=>typeof n==='number'&&Number.isFinite(n)
const coordinate=(n:unknown):n is number=>finite(n)&&Math.abs(n)<=100_000
const size=(n:unknown):n is number=>coordinate(n)&&n>1e-8
const nonnegative=(n:unknown):n is number=>finite(n)&&n>=0
const point=(x:unknown):x is Point=>Array.isArray(x)&&x.length===2&&x.every(coordinate)
const frame=(x:unknown):x is Point=>point(x)&&x.every(size)
const box=(x:unknown):x is Box=>Array.isArray(x)&&x.length===4&&x.slice(0,2).every(coordinate)&&x.slice(2).every(size)
const line=(x:unknown)=>Array.isArray(x)&&x.length>=2&&x.length<=12&&x.every(point)
const hex=(x:unknown):x is string=>typeof x==='string'&&/^#[a-f0-9]{6}$/i.test(x)
const ordered=(p:readonly number[])=>p.every((x,i)=>nonnegative(x)&&(i===0||x>p[i-1]!))

function checkedRecord(input:unknown):RacquetEventRecord {
  const r=input as RacquetEventRecord|null
  if(r?.variant==='tennis-hit'&&point(r.ballPos)&&r.ballPos.every(Number.isInteger)&&r.ballPos[0]>=0&&r.ballPos[0]<3&&
    r.ballPos[1]>=0&&r.ballPos[1]<4&&[0,1,2,3].includes(r.strikePose)&&tennis.includes(r.strikeTech)) return r
  if(r?.variant==='badminton-flight'&&nonnegative(r.speed)&&nonnegative(r.height)&&badminton.includes(r.strikeTech)) return r
  if(r?.variant==='badminton-grip'&&(r.playerPos==='left'||r.playerPos==='right')&&
    (r.grip==='forehand'||r.grip==='backhand')&&badminton.includes(r.strikeTech)) return r
  throw new Error('Invalid match event attributes or classification')
}

function checkedDisplay(d:Display):Display {
  const r=d?.outer
  if(!r||!point(r.center)||!size(r.radius)||!size(r.width)||r.width>=2*r.radius||!finite(r.start)||!nonnegative(r.sweep)||
    r.sweep>360||!point(r.gaps)||r.gaps.some(n=>n<0||n>r.radius)||!hex(r.track)||!hex(r.active)||!d.colors||
    !['background','technique','leader','cell','selected'].every(n=>hex(d.colors[n as keyof Display['colors']]))||
    !Array.isArray(d.matrix)||d.matrix.length>12||!d.matrix.every((s:Cell)=>s&&box(s.bounds)&&typeof s.active==='boolean')||
    (d.heightBar!==null&&!box(d.heightBar))||!Array.isArray(d.technique)||d.technique.length>4||
    !d.technique.every((s:Technique)=>s&&size(s.width)&&((s.shape==='circle'&&point(s.center)&&size(s.radius))||
      (s.shape==='polyline'&&line(s.points)&&typeof s.closed==='boolean')))||!Array.isArray(d.leaders)||d.leaders.length>3||
    !d.leaders.every((l:Leader)=>l&&roles.includes(l.role)&&line(l.points)&&size(l.dotRadius)&&size(l.width))) {
    throw new Error('Invalid source band, match event mark or leader')
  }
  return d
}

function technique(record:RacquetEventRecord,center:Point,unit:number):Technique[] {
  const width=.08*unit
  const move=([x,y]:Point):Point=>[center[0]+x*unit,center[1]+y*unit]
  const path=(points:Point[],closed=false):Technique=>({shape:'polyline',points:points.map(move),width,closed})
  // Illustrative symbol assignments for new records. The paper allows editing the symbol group mapping.
  switch(record.strikeTech){
    case 'offensive': return [-.22,.20].map(y=>path([[-.31,y+.24],[0,y-.20],[.31,y+.24]]))
    case 'serve':
    case 'service': return [path([[-.24,.25],[.24,-.25],[.24,.07]]),path([[-.08,-.25],[.24,-.25]])]
    case 'defensive': return [path([[-.28,-.28],[.28,-.28],[.26,.11],[0,.34],[-.26,.11]],true)]
    case 'backcourt': return [path([[-.30,-.22],[.30,-.22],[0,.30]],true)]
    case 'midfield': return [path([[-.27,-.28],[.27,-.28],[.27,.28],[-.27,.28]],true)]
    default: return [{shape:'circle',center,radius:unit*.36,width}]
  }
}

function bucket(value:number,cuts:readonly number[]):number {
  return (1+cuts.filter(x=>value>=x).length)/(cuts.length+1)
}

function recordDisplay(r:RacquetEventRecord,o:RacquetEventOptions):Display {
  if(!o||!frame(o.frame)) throw new Error('Invalid match event viewport')
  const center:Point=[o.frame[0]/2,o.frame[1]/2], span=Math.min(...o.frame), extent=span*.55
  const origin:Point=[center[0]-extent/2,center[1]-extent/2]
  const d:Display={outer:{center,radius:span*.439,width:span*.082,start:0,sweep:0,gaps:[0,0],track:'#f2f2f2',active:'#bfbfbf'},
    matrix:[],technique:technique(r,center,span*.50),heightBar:null,leaders:[],colors}
  if(r.variant==='badminton-flight') {
    if(!Array.isArray(o.heightCuts)||o.heightCuts.length!==2||!ordered(o.heightCuts)||!Array.isArray(o.speedCuts)||
      o.speedCuts.length<1||o.speedCuts.length>30||!ordered(o.speedCuts)) throw new Error('Invalid height or speed thresholds for stroke bins')
    d.outer.sweep=360*bucket(r.speed,o.speedCuts)
    const h=extent*bucket(r.height,o.heightCuts)
    d.heightBar=[origin[0],origin[1]+extent-h,extent,h]
    return d
  }
  const tennis=r.variant==='tennis-hit',rows=tennis?3:1,cols=tennis?4:2, gap=span*.023
  const cellWidth=(extent-(cols-1)*gap)/cols,cellHeight=(extent-(rows-1)*gap)/rows
  const [selectedRow,selectedCol]=tennis?r.ballPos:[0,r.playerPos==='left'?0:1]
  d.matrix=Array.from({length:rows*cols},(_,i)=>{
    const x=i%cols,y=Math.floor(i/cols)
    return {bounds:[origin[0]+x*(cellWidth+gap),origin[1]+y*(cellHeight+gap),cellWidth,cellHeight],active:x===selectedCol&&y===selectedRow}
  })
  d.outer.gaps=[span*.026,tennis?span*.026:0]
  d.outer.sweep=tennis?90:180
  d.outer.start=d.outer.sweep*(tennis?r.strikePose:r.grip==='forehand'?0:1)
  return d
}

export function racquetEventArcPath(r:Ring):string {
  if(r.sweep<=0||r.sweep>=360) return ''
  const from=arcPoint(r.start,r.radius),to=arcPoint(r.start+r.sweep,r.radius)
  const [x,y]=r.center
  return `M${from[0]+x},${from[1]+y} A${r.radius},${r.radius} 0 ${r.sweep>180?1:0} 1 ${to[0]+x},${to[1]+y}`
}

export function racquetEventGeometry(input:RacquetEventInput) {
  if(input?.inputKind==='record') {
    const record=checkedRecord(input.record),d=recordDisplay(record,input.options)
    return {...d,frame:input.options.frame,transform:identity,variant:record.variant,inputKind:input.inputKind,sourceKey:null}
  }
  if(input?.inputKind==='display-proxy'&&input.sourceKey&&variants.includes(input.record?.variant)) {
    const t=input.layout?.nativeToViewport
    if(!frame(input.layout.frame)||!Array.isArray(t)||t.length!==6||!size(t[0])||t[1]!==0||t[2]!==0||
      !size(t[3])||!coordinate(t[4])||!coordinate(t[5])) throw new Error('Invalid native source coordinates or viewport')
    return {...checkedDisplay(input.display),frame:input.layout.frame,transform:t,variant:input.record.variant,
      inputKind:input.inputKind,sourceKey:input.sourceKey}
  }
  throw new Error('Invalid match event glyph input type')
}

export function racquetEventFromRecord(raw:unknown,options:RacquetEventOptions):RacquetEventInput {
  const input={inputKind:'record',record:checkedRecord(raw),options} as const
  racquetEventGeometry(input)
  return input
}
