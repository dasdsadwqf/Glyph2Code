type Point = [x: number, y: number]

export interface OuiMembershipRecord {
  id: string
  members: string[] | null
}

export interface OuiMembershipLayout {
  origin: Point
  step: Point
}

export interface OuiMembershipStyle {
  memberRadius: number
  nonMemberRadius: number
  memberFill: string
  nonMemberFill: string
  strokeColor: string
  strokeWidth: number
  background: string
  padding: number
}

export interface OuiMembershipSourceViewport {
  frame: [width: number, height: number]
  transform: [sx: number, sy: number, tx: number, ty: number]
  clipToFrame: true
}

export interface OuiMembershipData {
  inputKind: 'record' | 'source-record'
  algorithmIds: string[]
  record: OuiMembershipRecord | null
  layout: OuiMembershipLayout
  style: OuiMembershipStyle
  sourceViewport: OuiMembershipSourceViewport | null
}

interface Rect { x: number; y: number; width: number; height: number }

interface Dot {
  algorithmId: string
  isMember: boolean
  cx: number
  cy: number
  radius: number
  fill: string
  stroke: string
  strokeWidth: number
}

export interface OuiMembershipGeometry {
  inputKind: OuiMembershipData['inputKind']
  state: 'known' | 'unknown'
  recordId: string | null
  algorithmIds: string[]
  members: string[] | null
  memberCount: number | null
  dots: Dot[]
  style: OuiMembershipStyle
  layout: OuiMembershipLayout
  bounds: Rect
  viewBox: string
  transform: OuiMembershipSourceViewport['transform'] | null
  clipToFrame: boolean
}

// Chromium gfx::SizeF clamps sizes of eight Float32 epsilons or less to zero.
const CHROMIUM_TRIVIAL_SIZE = 2 ** -20

function requireValue(condition: unknown, field: string): asserts condition {
  if (!condition) throw new TypeError(`Oui membership invalid ${field}`)
}

function checkObject<T>(value: T, field: string): asserts value is T & object {
  requireValue(value !== null && typeof value === 'object' && !Array.isArray(value), field)
}

function svgNumber(value: number) {
  const rounded = Math.fround(value)
  requireValue(Number.isFinite(rounded) && (value === 0 || rounded !== 0), 'SVG number')
  return rounded
}

function svgLength(value: number) {
  // Edge clamps SVGLength at this limit even though Float32 supports larger numbers.
  requireValue(Math.abs(value) <= 33_554_428, 'SVG length range')
  return svgNumber(value)
}

function dimension(value: number, field: string, allowZero = false) {
  requireValue(Number.isFinite(value) && (allowZero ? value >= 0 : value > 0), field)
  svgLength(value)
  return value
}

function hex(value: string, field: string) {
  requireValue(typeof value === 'string' && /^#[\da-f]{6}$/i.test(value), field)
  return value
}

function readStyle(style: OuiMembershipStyle): OuiMembershipStyle {
  checkObject(style, 'style')
  return {
    memberRadius: dimension(style.memberRadius, 'style.memberRadius'),
    nonMemberRadius: dimension(style.nonMemberRadius, 'style.nonMemberRadius'),
    memberFill: hex(style.memberFill, 'style.memberFill'),
    nonMemberFill: hex(style.nonMemberFill, 'style.nonMemberFill'),
    strokeColor: hex(style.strokeColor, 'style.strokeColor'),
    strokeWidth: dimension(style.strokeWidth, 'style.strokeWidth', true),
    background: style.background === 'none' ? 'none' : hex(style.background, 'style.background'),
    padding: dimension(style.padding, 'style.padding', true),
  }
}

function readPoint(point: Point, field: string): Point {
  requireValue(Array.isArray(point) && point.length === 2 &&
    Number.isFinite(point[0]) && Number.isFinite(point[1]), field)
  return [point[0], point[1]]
}

function readLayout(layout: OuiMembershipLayout): OuiMembershipLayout {
  checkObject(layout, 'layout')
  return { origin: readPoint(layout.origin, 'layout.origin'), step: readPoint(layout.step, 'layout.step') }
}

function nonblankId(id: unknown): id is string {
  return typeof id === 'string' && id.trim().length > 0
}

function readIds(input: string[], field: string) {
  requireValue(Array.isArray(input), field)
  const ids = new Set<string>()
  for (const id of input) {
    requireValue(nonblankId(id), field)
    ids.add(id)
  }
  return ids
}

function readRecord(record: OuiMembershipRecord | null, domain: Set<string>): OuiMembershipRecord | null {
  if (record === null) return null
  checkObject(record, 'record')
  const { id, members } = record
  requireValue(nonblankId(id), 'record.id')
  if (members === null) return { id, members }
  const memberIds = readIds(members, 'record.members')
  for (const memberId of memberIds) requireValue(domain.has(memberId), 'record.members outside algorithmIds')
  return { id, members: [...memberIds] }
}

function readViewport(viewport: OuiMembershipSourceViewport | null): OuiMembershipSourceViewport {
  checkObject(viewport, 'sourceViewport')
  const { frame, transform, clipToFrame } = viewport
  requireValue(Array.isArray(frame) && frame.length === 2, 'sourceViewport.frame')
  requireValue(Array.isArray(transform) && transform.length === 4, 'sourceViewport.transform')
  const [sx, sy, tx, ty] = transform
  requireValue(Number.isFinite(sx) && Number.isFinite(sy) && sx > 0 && sy > 0, 'sourceViewport.transform scale')
  requireValue(Number.isFinite(tx) && Number.isFinite(ty), 'sourceViewport.transform translation')
  svgNumber(sx)
  svgNumber(sy)
  svgLength(tx)
  svgLength(ty)
  requireValue(clipToFrame === true, 'sourceViewport.clipToFrame')
  return {
    frame: [dimension(frame[0], 'sourceViewport.frame[0]'), dimension(frame[1], 'sourceViewport.frame[1]')],
    transform: [sx, sy, tx, ty], clipToFrame,
  }
}

function readData(data: OuiMembershipData): OuiMembershipData {
  checkObject(data, 'data')
  const { inputKind } = data
  requireValue(inputKind === 'record' || inputKind === 'source-record', 'inputKind')
  const domain = readIds(data.algorithmIds, 'algorithmIds')
  requireValue(domain.size === data.algorithmIds.length, 'algorithmIds duplicate IDs')
  const record = readRecord(data.record, domain)
  const style = readStyle(data.style)
  const layout = readLayout(data.layout)
  let sourceViewport: OuiMembershipSourceViewport | null = null
  if (inputKind === 'source-record') {
    requireValue(record && record.members !== null, 'source-record.record')
    sourceViewport = readViewport(data.sourceViewport)
  } else {
    requireValue(data.sourceViewport === null, 'record.sourceViewport')
  }
  return { inputKind, algorithmIds: [...domain], record, layout, style, sourceViewport }
}

function slot({ origin, step }: OuiMembershipLayout, index: number): Point {
  return [origin[0] + index * step[0], origin[1] + index * step[1]]
}

function comparisonBounds(layout: OuiMembershipLayout, style: OuiMembershipStyle, count: number): Rect {
  // All slots reserve the larger radius so membership changes keep their visual size.
  const edge = count ? Math.max(style.memberRadius, style.nonMemberRadius) + style.strokeWidth / 2 : 0.5
  const margin = edge + style.padding
  const [startX, startY] = layout.origin
  const [endX, endY] = slot(layout, Math.max(0, count - 1))
  const x = Math.min(startX, endX) - margin
  const y = Math.min(startY, endY) - margin
  return { x, y, width: Math.max(startX, endX) + margin - x, height: Math.max(startY, endY) + margin - y }
}

function checkRect({ x, y, width, height }: Rect) {
  const left = svgLength(x)
  const top = svgLength(y)
  const svgWidth = svgLength(width)
  const svgHeight = svgLength(height)
  requireValue(svgWidth > CHROMIUM_TRIVIAL_SIZE && svgHeight > CHROMIUM_TRIVIAL_SIZE, 'SVG collapsed viewport')
  const right = svgLength(left + svgWidth)
  const bottom = svgLength(top + svgHeight)
  requireValue(left < right && top < bottom, 'SVG collapsed bounds')
  svgLength(x + width)
  svgLength(y + height)
}

function checkAxis(center: number, radius: number, outerRadius: number) {
  const rounded = svgLength(center)
  requireValue(svgLength(center - radius) < rounded && svgLength(center + radius) > rounded, 'SVG collapsed circle edges')
  svgLength(center - outerRadius)
  svgLength(center + outerRadius)
  return rounded
}

function checkSlots(data: OuiMembershipData) {
  const { layout, style, sourceViewport } = data
  const count = data.algorithmIds.length
  requireValue(count <= 1 || layout.step[0] !== 0 || layout.step[1] !== 0, 'layout.step')
  if (!count) return
  const radius = svgLength(Math.min(style.memberRadius, style.nonMemberRadius))
  const outerRadius = svgLength(Math.max(style.memberRadius, style.nonMemberRadius)) + svgLength(style.strokeWidth) / 2
  const [sx, sy, tx, ty] = sourceViewport
    ? sourceViewport.transform.map(svgNumber) as OuiMembershipSourceViewport['transform']
    : [1, 1, 0, 0] as const
  requireValue(2 * radius * Math.min(1, sx, sy) > CHROMIUM_TRIVIAL_SIZE, 'SVG collapsed circle')
  let previous: Point | null = null
  let previousPlacement: Point | null = null
  for (let index = 0; index < count; index++) {
    const [x, y] = slot(layout, index)
    const cx = checkAxis(svgLength(x), radius, outerRadius)
    const cy = checkAxis(svgLength(y), radius, outerRadius)
    requireValue(previous === null || previous[0] !== cx || previous[1] !== cy, 'SVG collapsed slots')
    previous = [cx, cy]
    if (sourceViewport) {
      const placedX = checkAxis(cx * sx + tx, radius * sx, outerRadius * sx)
      const placedY = checkAxis(cy * sy + ty, radius * sy, outerRadius * sy)
      requireValue(previousPlacement === null || previousPlacement[0] !== placedX || previousPlacement[1] !== placedY,
        'SVG collapsed source slots')
      previousPlacement = [placedX, placedY]
    }
  }
}

function preflight(data: OuiMembershipData): Rect {
  const { sourceViewport, layout, style, algorithmIds } = data
  const bounds = sourceViewport
    ? { x: 0, y: 0, width: sourceViewport.frame[0], height: sourceViewport.frame[1] }
    : comparisonBounds(layout, style, algorithmIds.length)
  checkRect(bounds)
  checkSlots(data)
  return bounds
}

export function ouiMembershipGeometry(input: OuiMembershipData): OuiMembershipGeometry {
  const data = readData(input)
  const bounds = preflight(data)
  const { inputKind, algorithmIds, record, layout, style, sourceViewport } = data
  const members = record?.members ?? null
  const included = members === null ? null : new Set(members)
  const dots = included === null ? [] : algorithmIds.map((algorithmId, index) => {
    const [cx, cy] = slot(layout, index)
    const isMember = included.has(algorithmId)
    return {
      algorithmId, isMember, cx, cy, radius: isMember ? style.memberRadius : style.nonMemberRadius,
      fill: isMember ? style.memberFill : style.nonMemberFill, stroke: style.strokeColor, strokeWidth: style.strokeWidth,
    }
  })
  return {
    inputKind, state: members === null ? 'unknown' : 'known', recordId: record?.id ?? null, algorithmIds, members,
    memberCount: members?.length ?? null, dots, style, layout, bounds,
    viewBox: `${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`,
    transform: sourceViewport?.transform ?? null, clipToFrame: sourceViewport !== null,
  }
}

export function ouiMembershipWithRecord(
  template: OuiMembershipData, record: OuiMembershipRecord | null,
  algorithmIds: string[] = template.algorithmIds, layout: OuiMembershipLayout = template.layout,
): OuiMembershipData {
  checkObject(template, 'template')
  const data = readData({ inputKind: 'record', algorithmIds, record, layout, style: template.style, sourceViewport: null })
  preflight(data)
  return data
}
