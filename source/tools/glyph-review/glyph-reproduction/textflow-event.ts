export type TextFlowEventKind = 'birth' | 'death' | 'split' | 'merge'

export interface TextFlowEventRecord {
  id: string
  beforeTopics: string[] | null
  afterTopics: string[] | null
  importance: number | null
}

export interface TextFlowEventOptions {
  importanceDomain: [number, number]
  scaleRange: [number, number]
}

interface EllipseStyle {
  radii: [number, number]
  stroke: string
  width: number
}

interface BranchStyle {
  stemLength: number
  armLength: number
  upperHeight: number
  lowerHeight: number
  width: number
  stroke: string
}

export interface TextFlowEventStyle {
  birth: EllipseStyle & { fill: string }
  death: EllipseStyle
  split: BranchStyle
  merge: BranchStyle
  background: string
  padding: number
}

export interface TextFlowEventSourceViewport {
  frame: [number, number]
  transform: [sx: number, sy: number, tx: number, ty: number]
  clipToFrame: true
}

export interface TextFlowEventRawData {
  inputKind: 'record'
  record: TextFlowEventRecord | null
  options: TextFlowEventOptions
  style: TextFlowEventStyle
  sourceViewport: null
}

export interface TextFlowEventSourceData {
  inputKind: 'source-example'
  eventKind: TextFlowEventKind
  record: null
  options: TextFlowEventOptions
  style: TextFlowEventStyle
  sourceViewport: TextFlowEventSourceViewport
}

export type TextFlowEventData = TextFlowEventRawData | TextFlowEventSourceData

type State = 'known' | 'unknown' | 'unknown-topology' | 'unknown-importance' |
  'no-event' | 'continuation' | 'unsupported-complex'
type Point = [x: number, y: number]
interface Rect { x: number; y: number; width: number; height: number }
interface Ellipse { cx: 0; cy: 0; rx: number; ry: number; fill: string; stroke: string; width: number }
interface Branch { points: [Point, [0, 0], Point]; stroke: string; width: number }

// Chromium gfx::SizeF clamps sizes of eight Float32 epsilons or less to zero.
const CHROMIUM_TRIVIAL_SIZE = 2 ** -20

export interface TextFlowEventGeometry {
  inputKind: TextFlowEventData['inputKind']
  state: State
  recordId: string | null
  eventKind: TextFlowEventKind | null
  beforeCount: number | null
  afterCount: number | null
  importance: number | null
  scale: number | null
  style: TextFlowEventStyle
  options: TextFlowEventOptions
  ellipse: Ellipse | null
  branches: Branch[]
  bounds: Rect
  viewBox: string
  transform: TextFlowEventSourceViewport['transform'] | null
  clipToFrame: boolean
}

function requireValue(condition: unknown, field: string): asserts condition {
  if (!condition) throw new TypeError(`TextFlow event invalid ${field}`)
}

function checkObject(value: unknown, field: string) {
  requireValue(value !== null && typeof value === 'object' && !Array.isArray(value), field)
}

function svgNumber(value: number) {
  const rounded = Math.fround(value)
  requireValue(Number.isFinite(rounded) && (value === 0 || rounded !== 0), 'SVG number')
  return rounded
}

function svgLength(value: number) {
  // Edge clamps SVGLength even when Float32 can represent the coordinate.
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

function readEllipseStyle(style: EllipseStyle, field: string): EllipseStyle {
  checkObject(style, field)
  const { radii, stroke, width } = style
  requireValue(Array.isArray(radii) && radii.length === 2, `${field}.radii`)
  return {
    radii: [dimension(radii[0], `${field}.radii[0]`), dimension(radii[1], `${field}.radii[1]`)],
    stroke: hex(stroke, `${field}.stroke`),
    width: dimension(width, `${field}.width`),
  }
}

function readBranchStyle(style: BranchStyle, field: string): BranchStyle {
  checkObject(style, field)
  return {
    stemLength: dimension(style.stemLength, `${field}.stemLength`),
    armLength: dimension(style.armLength, `${field}.armLength`),
    upperHeight: dimension(style.upperHeight, `${field}.upperHeight`),
    lowerHeight: dimension(style.lowerHeight, `${field}.lowerHeight`),
    width: dimension(style.width, `${field}.width`),
    stroke: hex(style.stroke, `${field}.stroke`),
  }
}

function readStyle(style: TextFlowEventStyle): TextFlowEventStyle {
  checkObject(style, 'style')
  return {
    birth: { ...readEllipseStyle(style.birth, 'style.birth'), fill: hex(style.birth.fill, 'style.birth.fill') },
    death: readEllipseStyle(style.death, 'style.death'),
    split: readBranchStyle(style.split, 'style.split'),
    merge: readBranchStyle(style.merge, 'style.merge'),
    background: style.background === 'none' ? 'none' : hex(style.background, 'style.background'),
    padding: dimension(style.padding, 'style.padding', true),
  }
}

function readOptions(options: TextFlowEventOptions): TextFlowEventOptions {
  checkObject(options, 'options')
  const { importanceDomain, scaleRange } = options
  requireValue(Array.isArray(importanceDomain) && importanceDomain.length === 2, 'options.importanceDomain')
  const [low, high] = importanceDomain
  requireValue(Number.isFinite(low) && Number.isFinite(high) && low < high, 'options.importanceDomain')
  requireValue(Array.isArray(scaleRange) && scaleRange.length === 2, 'options.scaleRange')
  const [start, end] = scaleRange
  requireValue(Number.isFinite(start) && Number.isFinite(end) && start > 0 && end > 0, 'options.scaleRange')
  return { importanceDomain: [low, high], scaleRange: [start, end] }
}

function nonblankId(id: unknown): id is string {
  return typeof id === 'string' && id.trim().length > 0
}

function readTopics(topics: string[] | null, field: string) {
  if (topics === null) return null
  requireValue(Array.isArray(topics), field)
  const values = [...topics]
  requireValue(values.every(nonblankId), field)
  return values
}

function readRecord(record: TextFlowEventRecord | null): TextFlowEventRecord | null {
  if (record === null) return null
  checkObject(record, 'record')
  const { id, importance, beforeTopics, afterTopics } = record
  requireValue(nonblankId(id), 'record.id')
  requireValue(importance === null || Number.isFinite(importance), 'record.importance')
  return {
    id, importance,
    beforeTopics: readTopics(beforeTopics, 'record.beforeTopics'),
    afterTopics: readTopics(afterTopics, 'record.afterTopics'),
  }
}

function readViewport(viewport: TextFlowEventSourceViewport): TextFlowEventSourceViewport {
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

function classify(before: number | null, after: number | null): TextFlowEventKind | Exclude<State, 'known' | 'unknown' | 'unknown-importance'> {
  if (before === null || after === null) return 'unknown-topology'
  if (before === 1 && after === 1) return 'continuation'
  if (before === 0 && after === 0) return 'no-event'
  if (after === 1) return before === 0 ? 'birth' : 'merge'
  if (before === 1) return after === 0 ? 'death' : 'split'
  return 'unsupported-complex'
}

function isEventKind(value: unknown): value is TextFlowEventKind {
  return value === 'birth' || value === 'death' || value === 'split' || value === 'merge'
}

function importanceScale(importance: number, { importanceDomain, scaleRange }: TextFlowEventOptions) {
  const [low, high] = importanceDomain
  const [start, end] = scaleRange
  if (importance <= low) return start
  if (importance >= high) return end
  const span = high - low
  // Halve the inputs if a finite domain spanning zero would overflow on subtraction.
  const t = Number.isFinite(span) ? (importance - low) / span : (importance / 2 - low / 2) / (high / 2 - low / 2)
  return start <= end ? start + (end - start) * t : end + (start - end) * (1 - t)
}

function createMarks(kind: TextFlowEventKind, scale: number, style: TextFlowEventStyle) {
  const size = (value: number) => {
    const scaled = value * scale
    requireValue(scaled > 0, 'SVG number')
    svgLength(scaled)
    return scaled
  }
  if (kind === 'birth' || kind === 'death') {
    const { radii: [rx, ry], width, stroke } = style[kind]
    const ellipse: Ellipse = {
      cx: 0, cy: 0, rx: size(rx), ry: size(ry), width: size(width), stroke,
      fill: kind === 'birth' ? style.birth.fill : 'none',
    }
    return { ellipse, branches: [] }
  }

  const { stemLength, armLength, upperHeight, lowerHeight, stroke, width } = style[kind]
  const direction = kind === 'split' ? 1 : -1
  const x = direction * size(armLength)
  const stem: Point = [-direction * size(stemLength), 0]
  const strokeWidth = size(width)
  // Both arms are part of the event symbol. Their count does not represent topic cardinality.
  const branches: Branch[] = [
    { points: [stem, [0, 0], [x, -size(upperHeight)]], stroke, width: strokeWidth },
    { points: [stem, [0, 0], [x, size(lowerHeight)]], stroke, width: strokeWidth },
  ]
  return { ellipse: null, branches }
}

function markExtent(ellipse: Ellipse | null, branches: Branch[]) {
  if (ellipse) return { left: -ellipse.rx, top: -ellipse.ry, right: ellipse.rx, bottom: ellipse.ry, width: ellipse.width }
  if (!branches.length) return null
  const points = branches.flatMap(branch => branch.points)
  return {
    left: Math.min(...points.map(point => point[0])),
    top: Math.min(...points.map(point => point[1])),
    right: Math.max(...points.map(point => point[0])),
    bottom: Math.max(...points.map(point => point[1])),
    width: branches[0]!.width,
  }
}

function comparisonBounds(style: TextFlowEventStyle, options: TextFlowEventOptions): Rect {
  // A shared frame preserves visual size changes when the SVG fits a fixed-size panel.
  const maxScale = Math.max(...options.scaleRange)
  const outlines = (['birth', 'death', 'split', 'merge'] as const).map(kind => {
    const { ellipse, branches } = createMarks(kind, maxScale, style)
    const { left, top, right, bottom, width } = markExtent(ellipse, branches)!
    const margin = width / 2 + style.padding
    return { left: left - margin, top: top - margin, right: right + margin, bottom: bottom + margin }
  })
  const x = Math.min(...outlines.map(outline => outline.left))
  const y = Math.min(...outlines.map(outline => outline.top))
  return {
    x, y,
    width: Math.max(...outlines.map(outline => outline.right)) - x,
    height: Math.max(...outlines.map(outline => outline.bottom)) - y,
  }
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

function checkPlacement(
  extent: NonNullable<ReturnType<typeof markExtent>>, transform: TextFlowEventSourceViewport['transform'],
) {
  const [sx, sy, tx, ty] = transform.map(svgNumber) as TextFlowEventSourceViewport['transform']
  for (const [low, high, scale, offset] of [
    [extent.left, extent.right, sx, tx], [extent.top, extent.bottom, sy, ty],
  ] as const) {
    const start = svgLength(low) * scale + offset
    const end = svgLength(high) * scale + offset
    const strokeWidth = svgLength(extent.width) * scale
    requireValue(svgLength(start) < svgLength(end) && svgLength(strokeWidth) > 0, 'SVG collapsed source placement')
    svgLength(start - strokeWidth / 2)
    svgLength(end + strokeWidth / 2)
    svgLength((high - low + extent.width) * scale)
  }
}

export function textFlowEventGeometry(data: TextFlowEventData): TextFlowEventGeometry {
  checkObject(data, 'data')
  const { inputKind } = data
  requireValue(inputKind === 'record' || inputKind === 'source-example', 'inputKind')
  const options = readOptions(data.options)
  const style = readStyle(data.style)
  const record = readRecord(data.record)
  let viewport: TextFlowEventSourceViewport | null = null
  let eventKind: TextFlowEventKind | null = null
  let state: State = 'unknown'
  let scale: number | null = null
  const beforeCount = record?.beforeTopics ? new Set(record.beforeTopics).size : null
  const afterCount = record?.afterTopics ? new Set(record.afterTopics).size : null
  const importance = record?.importance ?? null

  if (inputKind === 'source-example') {
    requireValue(record === null, 'source-example.record')
    requireValue(isEventKind(data.eventKind), 'source-example.eventKind')
    viewport = readViewport(data.sourceViewport)
    eventKind = data.eventKind
    state = 'known'
    scale = 1
  } else {
    requireValue(data.sourceViewport === null, 'record.sourceViewport')
    if (record) {
      const classification = classify(beforeCount, afterCount)
      if (isEventKind(classification)) {
        eventKind = classification
        state = importance === null ? 'unknown-importance' : 'known'
        if (importance !== null) scale = importanceScale(importance, options)
      } else {
        state = classification
      }
    }
  }

  const { ellipse, branches } = eventKind !== null && scale !== null
    ? createMarks(eventKind, scale, style) : { ellipse: null, branches: [] }
  if (ellipse) {
    requireValue(
      2 * svgNumber(ellipse.rx) > CHROMIUM_TRIVIAL_SIZE && 2 * svgNumber(ellipse.ry) > CHROMIUM_TRIVIAL_SIZE,
      'SVG collapsed ellipse',
    )
  }
  let bounds: Rect
  if (viewport) {
    const extent = markExtent(ellipse, branches)
    if (extent) checkPlacement(extent, viewport.transform)
    bounds = { x: 0, y: 0, width: viewport.frame[0], height: viewport.frame[1] }
  } else {
    bounds = comparisonBounds(style, options)
  }
  checkRect(bounds)
  return {
    inputKind, state, recordId: record?.id ?? null, eventKind, beforeCount, afterCount, importance, scale, style, options,
    ellipse, branches, bounds, viewBox: `${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`,
    transform: viewport?.transform ?? null, clipToFrame: viewport !== null,
  }
}

export function textFlowEventWithRecord(
  template: TextFlowEventData, record: TextFlowEventRecord | null, options: TextFlowEventOptions = template.options,
): TextFlowEventRawData {
  checkObject(template, 'template')
  const raw: TextFlowEventRawData = {
    inputKind: 'record', record: readRecord(record), options: readOptions(options),
    style: readStyle(template.style), sourceViewport: null,
  }
  textFlowEventGeometry(raw)
  return raw
}
