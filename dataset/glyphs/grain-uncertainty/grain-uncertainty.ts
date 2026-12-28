type Pair=readonly [number,number]
type Affine=readonly [number,number,number,number,number,number]
type GrainRank=0|1|2|3
type Line={from:Pair;to:Pair;width:number;color:string}
type Pattern={dash:number;gap:number}
type Layout={frame:Pair;line:Line}

export type GrainUncertaintyInput={
  inputKind:'record';record:{edgeId:string|null;uncertaintyRank:GrainRank|null};layout:Layout;
}|{
  inputKind:'operational-proxy';
  record:{edgeId:string|null;uncertaintyRank:null;uncertaintyValue:null;dashToStrokeWidth:number};
  layout:Layout;
}|{
  inputKind:'display-proxy';sourceKey:string;record:{edgeId:null;uncertaintyRank:GrainRank;uncertaintyValue:null};
  layout:Layout&{nativeToViewport:Affine};display:Pattern;
}

const counts=[2,3,5,7] as const
const duty=5/8
const operationalDashFloor=20/3
const identity:Affine=[1,0,0,1,0,0]
const positive=(n:number)=>Number.isFinite(n)&&n>0
const validPair=(p:Pair)=>p.length===2&&p.every(Number.isFinite)

export function grainUncertaintyGeometry(input:GrainUncertaintyInput) {
  const {frame,line}=input.layout
  if (!validPair(frame)||!frame.every(positive)) throw new Error('Invalid grain viewport')
  const {from,to,width,color}=line
  if (!validPair(from)||!validPair(to)||!positive(width)||!/^#[0-9a-f]{6}$/i.test(color)) throw new Error('Invalid grain line')
  const length=Math.hypot(to[0]-from[0],to[1]-from[1])
  if (!positive(length)) throw new Error('Grain line requires distinct endpoints')
  const rank=input.record.uncertaintyRank
  if (rank!==null&&(!Number.isInteger(rank)||rank<0||rank>=counts.length)) throw new Error('Invalid uncertainty rank')

  let pattern:Pattern|null=null
  let transform=identity
  if (input.inputKind==='display-proxy') {
    if (!input.sourceKey||input.record.edgeId!==null||input.record.uncertaintyValue!==null||rank===null) {
      throw new Error('Source grain preserves only the illustrated uncertainty rank')
    }
    transform=input.layout.nativeToViewport
    if (transform.length!==6||!transform.every(Number.isFinite)||
        transform[0]*transform[3]===transform[1]*transform[2]) throw new Error('Invalid grain transform')
    pattern=input.display
    if (!positive(pattern.dash)||!positive(pattern.gap)) throw new Error('Invalid observed dash pattern')
  } else if (input.inputKind==='operational-proxy') {
    // Approximate the author figures' display geometry using the measured
    // normalized dash length. The source application score is unavailable.
    const {dashToStrokeWidth,uncertaintyValue}=input.record
    if (rank!==null||uncertaintyValue!==null) throw new Error('Operational display keeps the uncertainty score unknown')
    if (!Number.isFinite(dashToStrokeWidth)||dashToStrokeWidth<operationalDashFloor) {
      throw new Error('Invalid normalized operational dash length')
    }
    const dash=dashToStrokeWidth*width
    const gap=Math.min(9*(dashToStrokeWidth-operationalDashFloor)**3,1.5*dashToStrokeWidth)*width
    if (!Number.isFinite(dash+gap)) throw new Error('Invalid rendered operational dash length')
    pattern={dash,gap}
  } else if (rank!==null) {
    const period=length/(counts[rank]-1+duty)
    pattern={dash:period*duty,gap:period*(1-duty)}
  }
  const markCount=pattern?(pattern.gap===0?1:Math.ceil(length/(pattern.dash+pattern.gap))):0
  return {frame,line,rank,pattern,markCount,transform,inputKind:input.inputKind,
          sourceKey:input.inputKind==='display-proxy'?input.sourceKey:undefined}
}
