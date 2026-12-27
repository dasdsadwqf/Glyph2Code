type Point = [number, number]
type Paint = Record<string, number | string>
type InkSample = [position: number, intensity: number]

interface PrintBasis {
  frame: Point
  center: Point
  radius: number
  aspect: number
  opacity: number
  pointWinner: number | null
  outcome: string | null
  tickCount: number | null
  serveAttempt: number | null
  serveSide: string | null
  zoom: number
  tickStep: number
  startAngle: number
  tickInner: number
  tickWidth: number
  fontRatio: number
  fontBaseline: number
  fontWeight?: number
  ringWidth: number
  triangleWidth: number
  palette: { one: string, two: string, background: string, outline: string }
}

interface PrintedTick {
  width: number
  lateralOffset: number
  innerStart: number
  intensity: number
  outerEnd?: number
}

interface PrintedLeg {
  axis: number
  inks: [position: number, intensity: number, visibleFrom?: number][]
  opticalJoin: InkSample[]
}

type LetterMatrix = [scaleX: number, scaleY: number, tx: number, ty: number]
type PrintedLetter =
  | { intensity: number }
  | { transform: LetterMatrix, profile: InkSample[] }
  | { transform: LetterMatrix, weight: 400 | 700 }

interface PrintedBody {
  center: Point
  outer: number
  inner: number
  optics?: { whiteRadius: number, opacityByRadius: [radius: number, opacity: number][] }
}

export interface TennisPrintProfile {
  basis: PrintBasis
  ticks?: PrintedTick[]
  serve: { starts: Point, legs: [PrintedLeg, PrintedLeg] } |
    { corner: Point, undercover: Point, fill: string }
  body?: PrintedBody
  letter?: PrintedLetter
}

export interface TennisPrintedGlyph extends PrintBasis {
  inputKind: string
  printProfile?: TennisPrintProfile
}

const PROFILE_BASIS = [
  'frame', 'center', 'radius', 'aspect', 'opacity', 'pointWinner', 'outcome', 'tickCount',
  'serveAttempt', 'serveSide', 'zoom', 'tickStep', 'startAngle', 'tickInner', 'tickWidth',
  'fontRatio', 'fontBaseline', 'fontWeight', 'ringWidth', 'triangleWidth', 'palette',
] as const satisfies readonly (keyof PrintBasis)[]

interface Gradient {
  attributes: Paint
  stops: Paint[]
}

function intensity(value: number) {
  if (!Number.isFinite(value) || value < 0 || value > 255) {
    throw new Error('Intensity must be between 0 and 255')
  }
  return value
}

function tint(value: number) {
  const tone = intensity(value)
  return `rgb(255,${tone},${tone})`
}

function alpha(value: number) {
  return (255 - intensity(value)) / 255
}

function sameBasis(a: unknown,b: unknown) {
  if (a === null || b === null || typeof a !== 'object' || typeof b !== 'object') return a === b
  const lhs = a as Record<string, unknown>
  const rhs = b as Record<string, unknown>
  const names = Object.keys(lhs)
  return names.length === Object.keys(rhs).length && names.every(name => lhs[name] === rhs[name])
}

function printTick(row: PrintedTick, angle: number, radius: number, [dx,dy]: Point, green: boolean): Paint {
  const radians = angle * Math.PI / 180
  const x = Math.cos(radians)
  const y = Math.sin(radians)
  const {width, lateralOffset, innerStart, intensity: tone} = row
  if (![width, lateralOffset, innerStart].every(Number.isFinite) ||
      width <= 0 || width > radius / 4 || Math.abs(lateralOffset) > width || innerStart <= 0 || innerStart >= radius) {
    throw new Error('Invalid printed tick geometry')
  }
  const end = row.outerEnd ?? radius * 1.03
  if (!Number.isFinite(end) || end<=innerStart || end>radius*1.25) throw Error('Invalid printed tick end')
  const paint = green ? `rgb(${tone},${128+127*intensity(tone)/255},${tone})` : tint(tone)
  return {
    x1: dx+x*innerStart-y*lateralOffset, y1: dy+y*innerStart+x*lateralOffset,
    x2: dx+x*end-y*lateralOffset, y2: dy+y*end+x*lateralOffset,
    'stroke-width': width, stroke: paint,
  }
}

function printBadge(profile: TennisPrintProfile, [cx, cy]: Point, id: string) {
  const serve=profile.serve
  if (!('legs' in serve)) {
    const [[x,y],[leadX,leadY]]=[serve.corner,serve.undercover]
    if (![x,y,leadX,leadY].every(Number.isFinite) || leadY>=y || x===leadX ||
        !/^#[\da-f]{6}$/i.test(serve.fill)) throw Error('Invalid first-serve print fill')
    const plate=`M${x-cx} ${y-cy}H${leadX-cx}L${x-cx} ${leadY-cy}Z`
    return {plate,fill:serve.fill,gradients:[],crossSections:[]}
  }
  const [vertical, horizontal] = serve.legs
  const starts = serve.starts
  const [ax, ay] = starts.map(Math.floor)
  const plate = `M${ax-cx} ${horizontal.axis-cy+.5}H${vertical.axis-cx+.5}V${ay-cy}L0 0Z`
  const gradients: Gradient[] = []
  const crossSections: Paint[] = []
  for (const axis of [0, 1]) {
    const leg = serve.legs[axis]
    const other = serve.legs[1-axis]
    const origin = axis === 0 ? cy : cx
    const acrossOrigin = axis === 0 ? cx : cy
    const from = Math.floor(starts[1-axis])-origin
    const to = Math.max(...other.inks.map(([at])=>at))+1-origin
    if (!Number.isInteger(leg.axis) || leg.inks.length < 1 || leg.inks.length > 3 ||
        leg.opticalJoin.length !== 2 || leg.inks.some(([position])=>!Number.isInteger(position) || Math.abs(position-leg.axis)>1) ||
        !Number.isFinite(from) || !Number.isFinite(to) || to<=from ||
        leg.opticalJoin.some(([position],index)=>position!==other.axis-2+index)) {
      throw new Error('Invalid printed serve-leg profile')
    }
    const core = leg.inks.find(([position])=>position===leg.axis)
    if (!core) throw new Error('Printed serve leg has no center sample')
    const name = `${id}-serve-${axis}`
    const probeEnd = leg.opticalJoin[0][0]-origin-.5
    const knots: InkSample[] = [[from,core[1]],[probeEnd,core[1]],
      ...leg.opticalJoin.map(([position,tone]): InkSample=>[position-origin+.5,tone])]
    const attrs = axis===0
      ? {x1:0,y1:from,x2:0,y2:to}
      : {x1:from,y1:0,x2:to,y2:0}
    gradients.push({attributes:{id:name,gradientUnits:'userSpaceOnUse',...attrs},
      stops:knots.map(([position,tone])=>({offset:(position-from)/(to-from),'stop-color':'#000','stop-opacity':alpha(tone)}))})
    for (const [position,tone,visibleFrom] of leg.inks) {
      const across = position - acrossOrigin
      const start=visibleFrom===undefined?from:visibleFrom-origin
      if (!Number.isFinite(start) || start<from || start>=to) throw new Error('Invalid printed leg entrance')
      const rect = axis===0
        ? {x:across,y:start,width:1,height:to-start}
        : {x:start,y:across,width:to-start,height:1}
      crossSections.push(position===leg.axis
        ? {...rect,fill:`url(#${name})`}
        : {...rect,fill:'#000',opacity:alpha(tone)})
    }
  }
  return {plate,fill:undefined,gradients,crossSections}
}

function printLetter(letter: PrintedLetter, cx: number, id: string) {
  if ('intensity' in letter) return {attributes:{fill:tint(letter.intensity)},gradient:null}
  const [sx,sy,tx,ty] = letter.transform
  if (![sx,sy,tx,ty].every(Number.isFinite) || sx<=0 || sy<=0) throw Error('Invalid printed letter transform')
  const transform=`matrix(${sx} 0 0 ${sy} ${tx} ${ty})`
  if ('weight' in letter) {
    if (![400,700].includes(letter.weight)) throw Error('Invalid printed letter weight')
    return {attributes:{transform,'font-weight':letter.weight},gradient:null}
  }
  if (letter.profile.length!==2) throw new Error('Invalid printed letter profile')
  const [[first],[last]]=letter.profile
  if (![first,last].every(Number.isFinite) || first>=last) throw new Error('Invalid printed letter profile')
  const left=first-1
  const right=last+1
  const coord=(x: number)=>(x-cx-tx)/sx
  const name=`${id}-letter`
  const samples: InkSample[]=[[left,255],...letter.profile,[right,255]]
  const gradient: Gradient={attributes:{id:name,gradientUnits:'userSpaceOnUse',x1:coord(left),x2:coord(right),y1:0,y2:0},
    stops:samples.map(([x,tone])=>({offset:(x-left)/(right-left),'stop-color':tint(tone)}))}
  return {attributes:{fill:`url(#${name})`,transform},gradient}
}

function bodyOpticalGradient(body: PrintedBody, [cx,cy]: Point, color: string, id: string) {
  const optics=body.optics
  if (!optics) return null
  const {whiteRadius,opacityByRadius}=optics
  const [radius,edge]=opacityByRadius.at(-1)??[0,0]
  if (!Number.isFinite(whiteRadius) || whiteRadius<=body.inner || whiteRadius>=body.outer ||
      radius<=body.outer || radius>body.outer*1.2 || edge!==0 || opacityByRadius[0]?.[0]!==0 ||
      opacityByRadius[0]?.[1]!==0 || opacityByRadius.length>32 || opacityByRadius.some(([at,value],i)=>
        !Number.isFinite(at) || !Number.isFinite(value) || value<0 || value>1 || (i>0&&at<=opacityByRadius[i-1][0]))) {
    throw Error('Invalid printed body optical profile')
  }
  const name=`${id}-body`
  const gradient: Gradient={attributes:{id:name,cx,cy,r:radius,gradientUnits:'userSpaceOnUse'},
    stops:opacityByRadius.map(([at,value])=>({offset:at/radius,'stop-color':color,'stop-opacity':value}))}
  return {white:{cx,cy,r:whiteRadius},ink:{cx,cy,r:radius,fill:`url(#${name})`},gradient}
}

/** Read a source optical profile only for its matching observed default geometry. */
export function tennisPrintGeometry(display: TennisPrintedGlyph,id:string) {
  const profile=display.printProfile
  if (display.inputKind!=='display-estimate' || !profile ||
      PROFILE_BASIS.some(key=>!sameBasis(profile.basis[key],display[key]))) return null
  const hollowBadge='legs' in profile.serve
  if (display.serveAttempt!==(hollowBadge?2:1) || !['ad','deuce'].includes(display.serveSide??'') || display.zoom!==2 ||
      display.aspect!==1 || !['forced','winner','unforced'].includes(display.outcome??'')) throw new Error('Printed profile scope is unsupported')
  if (profile.ticks && profile.ticks.length!==display.tickCount) throw new Error('Printed tick count disagrees with duration display')
  const [cx,cy]=display.center
  const calibrated=profile.body
  const [bodyX,bodyY]=calibrated?.center??display.center
  const shift: Point=[bodyX-cx,bodyY-cy]
  let body: Paint | null=null
  if (calibrated) {
    const {outer,inner}=calibrated
    if (![bodyX,bodyY,outer,inner].every(Number.isFinite) || inner<=0 || outer<=inner || outer>display.radius*1.2) {
      throw Error('Invalid printed body radii')
    }
    body={cx:shift[0],cy:shift[1],r:(outer+inner)/2,'stroke-width':outer-inner}
  }
  const radius=calibrated?.outer??display.radius
  const color=display.pointWinner===1?display.palette.one:display.palette.two
  const bodyOptics=calibrated?bodyOpticalGradient(calibrated,shift,color,id):null
  const ticks=profile.ticks?.map((row,i)=>printTick(row,display.startAngle+i*display.tickStep,radius,shift,display.pointWinner===1))??null
  const mirrored=hollowBadge&&display.serveSide==='ad'
  const badge={...printBadge(profile,mirrored?[display.frame[0]-cx,cy]:display.center,id),
    transform:mirrored?'scale(-1 1)':undefined}
  const letter=profile.letter?printLetter(profile.letter,cx,id):null
  return {ticks,badge,letter,body,bodyOptics}
}
