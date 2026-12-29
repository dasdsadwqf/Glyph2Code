type Point = readonly [number, number]
const seats = ['top','right','bottom','left'] as const
const paintOrder = ['left','bottom','right','top'] as const
type Seat = typeof seats[number]

interface Layout { frame: Point; center: Point; side: number; unreadOpacity: number }
interface Reader { id: string; seat: Seat; color: string; read: boolean | null }
export interface DocumentReading { readers: Reader[]; viewFrom: string | null }
export type CollaborativeReadingInput = { layout: Layout } & (
  { inputKind: 'display-proxy'; record: null; display: {colors: Record<Seat,string>; opacity: number} } |
  { inputKind: 'record'; record: DocumentReading | null }
)

const validPoint = (x: Point) => Array.isArray(x) && x.length === 2 && x.every(Number.isFinite)
const isColor = (x: string) => typeof x === 'string' && /^#[\da-f]{6}$/i.test(x)
const isId = (x: string) => typeof x === 'string' && x.trim().length > 0

function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new RangeError(message)
}

type State = 'legend' | 'read' | 'unread' | 'unknown'

export function collaborativeReadingGeometry(input: CollaborativeReadingInput) {
  const { layout } = input
  check(validPoint(layout.frame) && layout.frame.every(n=>n>0) && validPoint(layout.center) &&
    Number.isFinite(layout.side) && layout.side>0 && Number.isFinite(layout.unreadOpacity) &&
    layout.unreadOpacity>0 && layout.unreadOpacity<1, 'Specify square size, center and unread opacity from 0 to 1')
  const [cx,cy] = layout.center, rr = layout.side / 2
  const center: Point = [cx,cy], tl: Point = [cx-rr,cy-rr], tr: Point = [cx+rr,cy-rr]
  const bl: Point = [cx-rr,cy+rr], br: Point = [cx+rr,cy+rr]
  const corners = {top:[tl,tr],right:[tr,br],bottom:[bl,br],left:[tl,bl]} as const
  const triangle = (seat: Seat, displaySeat: Seat, id: string, color: string, state: State, opacity: number) => {
    const [a,b] = corners[displaySeat]
    const note: Point = [(cx+a[0]+b[0])/3,(cy+a[1]+b[1])/3]
    return {seat,displaySeat,id,color,state,opacity,points:[center,a,b],note}
  }
  if (input.inputKind === 'display-proxy') {
    const { opacity, colors } = input.display
    check(input.record === null && Number.isFinite(opacity) && opacity>0 && opacity<1 &&
      paintOrder.every(seat=>isColor(colors[seat])), 'Legend requires four colors and opacities with empty reading records')
    return { layout, state: 'display-proxy' as const, rotation: 0,
      triangles: paintOrder.map(seat=>triangle(seat,seat,seat,colors[seat],'legend',opacity)) }
  }
  check(input.inputKind === 'record', 'Invalid reading glyph input mode')
  const { record } = input
  if (record === null) return {layout,state:'empty' as const,rotation:0,triangles:[]}
  const { readers, viewFrom } = record
  check(Array.isArray(readers) && readers.length===4 && new Set(readers.map(r=>r.id)).size===4 &&
    new Set(readers.map(r=>r.seat)).size===4 && readers.every(r=>isId(r.id) && seats.includes(r.seat) && isColor(r.color) &&
      (r.read===null || typeof r.read==='boolean')), 'Specify four distinct analysts and seats, recognizable reading states and colors')
  const owner = readers.find(r=>r.id===viewFrom)
  check(viewFrom === null || owner !== undefined, 'Viewpoint must correspond to an analyst in the record')
  const turns = owner === undefined ? 0 : 2-seats.indexOf(owner.seat)
  const triangles = paintOrder.map(seat=>{
    const reader = readers.find(r=>r.seat===seat)!
    const displaySeat = seats[(seats.indexOf(seat)+turns+4)%4]!
    const state = reader.read===null ? 'unknown' : reader.read ? 'read' : 'unread'
    const opacity = state==='unknown' ? layout.unreadOpacity/2 : state==='read' ? 1 : layout.unreadOpacity
    return triangle(seat,displaySeat,reader.id,reader.color,state,opacity)
  })
  return {layout,state:'record' as const,rotation:90*turns,triangles}
}
