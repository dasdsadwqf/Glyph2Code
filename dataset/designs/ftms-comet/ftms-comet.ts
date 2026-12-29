type Point = readonly [number,number]
type Cubic = readonly [Point,Point,Point,Point]
type Side = 'upper'|'near'|'far'|'lower'
type Rails = readonly [Point[],Point[],Point[],Point[]]

interface Construction {
  rotationCenter: Point
  angularBoundaries: readonly [Point, Point, Point, Point]
  projectedCentroid: Point[]
  dash: Point
  phase: number
}

interface Options {
  frame: Point
  countScale: number
  radiusRange?: Point
  strokeWidth: number
  pointRadius: number
  color: string
  sectionDash?: number
  farRailDash?: number
}

interface Section {center:Point; aspect:number; angle:number}
interface RecordSection extends Section {ionCount:number | null}
interface DisplaySection extends Section {
  radius:number
  visibleSide?:'positive'|'negative'
  hiddenArc?:Cubic[]
}
type SectionGeometry = Section & {radius:number|null;minor:number|null;ionCount:number|null} &
  Pick<DisplaySection,'visibleSide'|'hiddenArc'>

export type FtmsCometInput = {options:Options} & (
  {inputKind:'display-proxy';record:null;observed:{sections:DisplaySection[];ions:Point[];guideRails?:Rails;construction?:Construction}} |
  {inputKind:'record';record:{sections:RecordSection[] | null;ions:Point[] | null} | null}
)

const point = (value: unknown): value is Point => Array.isArray(value) && value.length===2 && value.every(Number.isFinite)
const positive = (value: number) => Number.isFinite(value) && value>0

function check(condition: unknown,message:string): asserts condition {
  if (!condition) throw new RangeError(message)
}

function countRadius(count: number | null, options: Options): number | null {
  if (count === null || count === 0) return count
  const scaled = count * options.countScale
  const range = options.radiusRange
  return range ? Math.min(range[1], Math.max(range[0], scaled)) : scaled
}

function endpoint(section: Section, radius: number, side: number):Point {
  const theta=section.angle*Math.PI/180
  return [section.center[0]+side*radius*Math.sin(theta),section.center[1]-side*radius*Math.cos(theta)]
}

const sides = ['upper','near','far','lower'] as const

function calculatedPort(section: SectionGeometry, side: Side, facing: number):Point {
  const radius = section.radius!
  if (side==='upper'||side==='lower') return endpoint(section,radius,side==='upper'?1:-1)
  const theta=section.angle*Math.PI/180
  const offset=facing*(section.minor ?? 0)*(side==='near'?1:-1)
  return [section.center[0]+offset*Math.cos(theta),section.center[1]+offset*Math.sin(theta)]
}

function centroidPath(points: Point[]): string {
  // Interpolate the observed screen positions with a C² cubic spline.
  // The end segments share their adjacent cubic's third derivative.
  const n = points.length;
  const distance = points.slice(1).map(([x], i) => x - points[i]![0]);
  const slope = distance.map((dx, i) => (points[i + 1]![1] - points[i]![1]) / dx);
  const matrix = points.map((_, i) => {
    if (i === 0) {
      const l = distance[0]!, r = distance[1]!, span = l + r;
      return [0, r, span, ((l + 2 * span) * r * slope[0]! + l * l * slope[1]!) / span];
    }
    if (i === n - 1) {
      const l = distance[i - 2]!, r = distance[i - 1]!, span = l + r;
      return [span, l, 0, (r * r * slope[i - 2]! + (2 * span + r) * l * slope[i - 1]!) / span];
    }
    const l = distance[i - 1]!, r = distance[i]!;
    return [r, 2 * (l + r), l, 3 * (r * slope[i - 1]! + l * slope[i]!)];
  });
  for (let i = 1; i < n; ++i) {
    const current = matrix[i]!, previous = matrix[i - 1]!;
    const scale = current[0]! / previous[1]!;
    current[1] = current[1]! - scale * previous[2]!;
    current[3] = current[3]! - scale * previous[3]!;
  }
  const derivatives = new Array<number>(n);
  for (let i = n - 1; i >= 0; --i) {
    const [, diagonal, upper, rhs] = matrix[i]!;
    derivatives[i] = (rhs! - upper! * (derivatives[i + 1] ?? 0)) / diagonal!;
  }
  return `M ${points[0]!.join(' ')} ` + distance.map((dx, i) => {
    const a = points[i]!, b = points[i + 1]!, third = dx / 3;
    const coordinates = [a[0] + third, a[1] + derivatives[i]! * third,
      b[0] - third, b[1] - derivatives[i + 1]! * third, ...b];
    return `C ${coordinates.join(' ')}`;
  }).join(' ');
}

function constructionGeometry(guides: Construction, options: Options) {
  // Some annotation anchors extend beyond the fixed PDF crop.
  const local = (p: unknown): p is Point => point(p) &&
    p.every((v, i) => Math.abs(v) <= 3 * options.frame[i]!);
  const { rotationCenter, angularBoundaries, projectedCentroid, dash, phase } = guides;
  check(local(rotationCenter) && Array.isArray(angularBoundaries) && angularBoundaries.length === 4 &&
    angularBoundaries.every(local) && Array.isArray(projectedCentroid) && projectedCentroid.length >= 4 &&
    projectedCentroid.every((p, i) => local(p) && (i === 0 || p[0] - projectedCentroid[i - 1]![0] > 0.001)) &&
    point(dash) && dash.every(positive) && Number.isFinite(phase), 'Construction lines require finite projection and increasing x coordinates');
  const [a,b,c,d] = angularBoundaries.map(p => p.join(' '));
  const center = rotationCenter.join(' ');
  return {
    angularPath: `M ${a} L ${center} L ${b} M ${c} L ${center} M ${d} L ${center}`,
    centroidPath: centroidPath(projectedCentroid), dash, phase,
  };
}

export function ftmsCometGeometry(input:FtmsCometInput) {
  const {options}=input
  check(point(options.frame)&&options.frame.every(positive)&&positive(options.countScale)&&positive(options.strokeWidth)&&
    positive(options.pointRadius)&&/^#[\da-f]{6}$/i.test(options.color)&&
    [options.sectionDash,options.farRailDash].every(v=>v===undefined||positive(v)),'Invalid frame, ion scale or color')
  const range=options.radiusRange
  check(range===undefined||point(range)&&range[0]>=0&&range[1]>0&&range[0]<=range[1],
    'Section radius bounds must be ordered, finite and nonnegative')
  const contained=(p:unknown):p is Point=>point(p)&&p.every((v,i)=>v>=0&&v<=options.frame[i]!)
  const sectionValid=(s:Section)=>s && contained(s.center)&&positive(s.aspect)&&s.aspect<=1&&Number.isFinite(s.angle)

  let raw: {section:Section;radius:number|null;ionCount:number|null}[]
  let ions: Point[] | null
  let sectionsKnown: boolean
  let measuredRails:Rails|undefined
  let construction:ReturnType<typeof constructionGeometry>|undefined
  if (input.inputKind==='display-proxy') {
    const observation=input.observed
    check(input.record===null&&observation&&Array.isArray(observation.sections)&&observation.sections.every(s=>sectionValid(s)&&positive(s.radius)&&
      (s.visibleSide===undefined||s.visibleSide==='positive'||s.visibleSide==='negative')&&
      (s.hiddenArc===undefined||s.visibleSide!==undefined&&Array.isArray(s.hiddenArc)&&
        s.hiddenArc.every(c=>Array.isArray(c)&&c.length===4&&c.every(contained)))),
      'Source sections require valid geometry. Original ion counts remain unknown')
    raw=observation.sections.map(section=>({section,radius:section.radius,ionCount:null}))
    ions=observation.ions
    sectionsKnown=true
    measuredRails=observation.guideRails
    if (observation.construction !== undefined) {
      check(observation.construction !== null && typeof observation.construction === 'object','Invalid construction lines')
      construction=constructionGeometry(observation.construction,options)
    }
    check(measuredRails===undefined||Array.isArray(measuredRails)&&measuredRails.length===sides.length&&
      measuredRails.every(rail=>Array.isArray(rail)&&rail.length===raw.length&&rail.every(contained)),'Source joint and section mismatch')
  } else {
    check(input.inputKind==='record','Invalid input mode')
    const record=input.record
    const sections=record?.sections ?? null
    check(sections===null||Array.isArray(sections)&&sections.every(s=>sectionValid(s)&&
      (s.ionCount===null||Number.isSafeInteger(s.ionCount)&&s.ionCount>=0&&Number.isFinite(s.ionCount*options.countScale))),
      'Each section requires a valid position, projection direction and nonnegative integer ion count. Use null for unknown')
    raw=(sections??[]).map(section=>({section,ionCount:section.ionCount,
      radius:countRadius(section.ionCount,options)}))
    ions=record?.ions??null
    sectionsKnown=sections!==null
  }
  check(ions===null||Array.isArray(ions)&&ions.every(contained),'Projected ions must lie inside the frame')
  const sections:SectionGeometry[]=raw.map(({section,radius,ionCount})=>({...section,radius,ionCount,
    minor:radius===null?null:radius*section.aspect}))
  const ridges=sides.flatMap((side,index)=>{
    let distance=0
    const points=measuredRails?.[index] ?? sections.map((section,i)=>section.radius===null ? null :
      calculatedPort(section,side,i<Math.ceil(sections.length/2)?1:-1))
    return points.slice(1).flatMap((to,i)=>{
      const from=points[i]
      if (!from||!to) {
        distance=0
        return []
      }
      const dashOffset=-distance
      distance+=Math.hypot(to[0]-from[0],to[1]-from[1])
      return [{side,from,to,dashOffset}]
    })
  })
  const state=input.inputKind==='display-proxy'?'display-proxy':input.record===null?'empty':'record'
  return {state,options,sections,sectionsKnown,ridges,ions:ions??[],ionsKnown:ions!==null,construction}
}
