import { annularPath, polar } from '../_shared/smartadp.ts'

type Point = readonly [number, number]
type ClipBox = readonly [number, number, number, number]
type Transform = readonly [number, number, number, number]
type RGB = readonly [number, number, number]
type RecordId = string
type SectorRole = 'inner' | 'outer' | 'selected-outer'

export interface SkyLensDominationMember {
  readonly id: RecordId
  readonly color: string
  readonly dominates: readonly RecordId[] | null
}

export interface SkyLensDominationRecord {
  readonly id: RecordId
  readonly members: readonly SkyLensDominationMember[]
  readonly selectedId?: RecordId | null
}

export interface SkyLensDominationOptions {
  startAngleDeg: number
  unionCountDomain: Point
  innerRadiusRangePx: Point
  outerBandThicknessPx: number
  selectedOffsetPx: number
  outerDenominator: 'union' | 'member-score' | number
  outerAngleBudgetDeg: 'member-sector' | number
}

export interface SkyLensDominationLayout {
  frame: Point
  center: Point
}

export interface SkyLensDominationStyle {
  background: string
  stroke: string
  strokeWidth: number
  selectedStroke: string
  selectedStrokeWidth: number
}

export interface SkyLensDominationSourceViewport {
  frame: Point
  transform: Transform
  clipBox?: ClipBox
  clipToFrame?: true
}

export interface SkyLensDominationSourceStroke {
  rgb: RGB
  widthPx: number
  opacity: number
  cap: readonly [number, number, number]
  join: number
  dashPatternPdfPoints: string
}

interface ArcBoundary {
  readonly centerPx: Point
  readonly radiusPx: number
  readonly startAngleDeg: number
  readonly signedSweepDeg: number
}

interface ObservedSectorBase {
  point: string
  sourceSeq: number
  fillRgb: RGB
  stroke: SkyLensDominationSourceStroke | null
}

export type SkyLensDominationObservedSector = ObservedSectorBase & (
  | { role: 'inner' | 'outer', centerPx: Point, outerRadiusPx: number, startAngleDeg: number, signedSweepDeg: number }
  | { role: 'selected-outer', boundariesOuterThenInner: readonly [ArcBoundary, ArcBoundary] }
)

interface ContextIdentity {
  id: string
  role: string
  sourceSeq: number
}

interface ContextPaint {
  stroke?: SkyLensDominationSourceStroke | null
  fillRgb?: RGB | null
}

export type SkyLensDominationContextMark = ContextIdentity & (
  | ({ kind: 'line' | 'polyline' | 'polygon', points: readonly Point[] } & ContextPaint)
  | ({
    kind: 'arc', centerPx: Point, radiiPx: Point, startAngleDeg: number, signedSweepDeg: number,
    closeToCenter?: true,
  } & ContextPaint)
  | {
    kind: 'text', positionPx: Point, text: string, fontSizePx: number, fillRgb: RGB,
    fontFamily?: string, fontWeight?: string | number, rotateDeg?: number,
    textAnchor?: 'start' | 'middle' | 'end',
  }
)

export interface SkyLensDominationSourceDisplay {
  id: string
  paintOrderedSectors: readonly SkyLensDominationObservedSector[]
  context?: readonly SkyLensDominationContextMark[]
  rawDominatingScores: null
  rawUnionCount: null
  rawExclusiveCounts: null
}

interface SkyLensDominationView {
  layout: SkyLensDominationLayout
  style: SkyLensDominationStyle
}

export interface SkyLensDominationRecordData extends SkyLensDominationView {
  inputKind: 'record'
  record: SkyLensDominationRecord
  options: SkyLensDominationOptions
  sourceDisplay?: null
  sourceViewport?: null
}

export interface SkyLensDominationSourceData extends SkyLensDominationView {
  inputKind: 'display-proxy'
  record: null
  options?: null
  sourceDisplay: SkyLensDominationSourceDisplay
  sourceViewport?: SkyLensDominationSourceViewport | null
}

export type SkyLensDominationData = SkyLensDominationRecordData | SkyLensDominationSourceData

interface PathPaint {
  readonly d: string
  readonly fill: string
  readonly stroke: string
  readonly strokeWidth: number
  readonly strokeOpacity: number
  readonly lineCap: 'butt' | 'round' | 'square'
  readonly lineJoin: 'miter' | 'round' | 'bevel'
}

interface PaintIdentity {
  readonly id: string
  readonly role: string
  readonly sourceSeq: number | null
}

export interface SkyLensDominationPath extends PathPaint, PaintIdentity {
  readonly kind: 'sector'
  readonly role: SectorRole
  readonly memberId: RecordId
  readonly boundaries: readonly ArcBoundary[]
}

interface ContextPath extends PathPaint, PaintIdentity {
  readonly kind: 'context-path'
}

interface ContextText extends PaintIdentity {
  readonly kind: 'context-text'
  readonly positionPx: Point
  readonly text: string
  readonly fill: string
  readonly fontSizePx: number
  readonly fontFamily?: string
  readonly fontWeight?: string | number
  readonly rotateDeg?: number
  readonly textAnchor?: 'start' | 'middle' | 'end'
}

interface MemberGeometry {
  readonly id: RecordId
  readonly startAngleDeg: number | null
  readonly innerSweepDeg: number | null
  readonly outerSweepDeg: number | null
  readonly outerDenominator: number | null
  readonly outerAngleBudgetDeg: number | null
}

interface DominationContent {
  readonly status: 'ready' | 'empty' | 'unknown'
  readonly record: SkyLensDominationRecord | null
  readonly displayId: string | null
  readonly scoreByMember: Readonly<Record<RecordId, number | null>> | null
  readonly unionIds: readonly RecordId[] | null
  readonly unionCount: number | null
  readonly exclusiveIdsByMember: Readonly<Record<RecordId, readonly RecordId[]>> | null
  readonly exclusiveCountByMember: Readonly<Record<RecordId, number>> | null
  readonly innerRadiusPx: number | null
  readonly members: readonly MemberGeometry[] | null
  readonly paths: readonly SkyLensDominationPath[]
  readonly paint: readonly (SkyLensDominationPath | ContextPath | ContextText)[]
}

export interface SkyLensDominationGeometry extends DominationContent {
  readonly inputKind: SkyLensDominationData['inputKind']
  readonly recordId: RecordId | null
  readonly frame: Point
  readonly center: Point
  readonly viewBox: string
  readonly transform: Transform | null
  readonly clipBox: ClipBox | null
  readonly style: Readonly<SkyLensDominationStyle>
}

export interface SkyLensDominationRenderResult {
  geometry: SkyLensDominationGeometry | null
  error: string
}

const hexPaint = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i
const lineCaps = ['butt', 'round', 'square'] as const
const lineJoins = ['miter', 'round', 'bevel'] as const
const noPaths: readonly SkyLensDominationPath[] = Object.freeze([])

const unknownStatistics = {
  scoreByMember: null, unionIds: null, unionCount: null,
  exclusiveIdsByMember: null, exclusiveCountByMember: null, innerRadiusPx: null, members: null,
} as const

function requireValue(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

function finiteTuple(input: unknown, length: number): input is readonly number[] {
  return Array.isArray(input) && input.length === length && Array.from(input).every(Number.isFinite)
}

function point(input: Point, message: string): Point {
  requireValue(finiteTuple(input, 2), message)
  return Object.freeze([input[0], input[1]] as const)
}

function frameSize(input: Point): Point {
  const result = point(input, 'Dominance frame requires two finite dimensions.')
  requireValue(result[0] > 0 && result[1] > 0, 'Dominance frame dimensions must be positive.')
  return result
}

function identifier(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function hex(value: unknown): value is string {
  return typeof value === 'string' && hexPaint.test(value)
}

function nonnegative(value: number): boolean {
  return Number.isFinite(value) && value >= 0
}

function copyStyle(style: SkyLensDominationStyle): Readonly<SkyLensDominationStyle> {
  const { background, stroke, strokeWidth, selectedStroke, selectedStrokeWidth } = style
  requireValue([background, stroke, selectedStroke].every(hex), 'Dominance colors must be hexadecimal.')
  requireValue([strokeWidth, selectedStrokeWidth].every(nonnegative), 'Dominance stroke width must be finite and nonnegative.')
  return Object.freeze({ background, stroke, strokeWidth, selectedStroke, selectedStrokeWidth })
}

function validateOptions(options: SkyLensDominationOptions) {
  const { startAngleDeg, unionCountDomain, innerRadiusRangePx, outerBandThicknessPx,
    selectedOffsetPx, outerDenominator, outerAngleBudgetDeg } = options
  requireValue(Number.isFinite(startAngleDeg), 'Inner sector start angle must be finite.')
  requireValue(finiteTuple(unionCountDomain, 2) && unionCountDomain.every(Number.isSafeInteger) &&
    unionCountDomain[0] >= 0 && unionCountDomain[1] > unionCountDomain[0], 'Union count bounds must be increasing nonnegative integers.')
  requireValue(finiteTuple(innerRadiusRangePx, 2) && innerRadiusRangePx[0] >= 0 &&
    innerRadiusRangePx[1] >= innerRadiusRangePx[0], 'Inner radii must be finite, nonnegative and nondecreasing.')
  requireValue([outerBandThicknessPx, selectedOffsetPx].every(nonnegative), 'Outer thickness and selection offset must be finite and nonnegative.')
  requireValue(outerDenominator === 'union' || outerDenominator === 'member-score' ||
    (Number.isFinite(outerDenominator) && outerDenominator > 0), 'Specify union, member score or a finite positive total as the outer arc denominator.')
  requireValue(outerAngleBudgetDeg === 'member-sector' || (nonnegative(outerAngleBudgetDeg) && outerAngleBudgetDeg <= 360),
    'Specify the inner sector angle or 0–360 degrees for the outer arc budget.')
}

function checkedRecord(input: SkyLensDominationRecord): SkyLensDominationRecord {
  requireValue(identifier(input?.id), 'Comparison records require valid IDs.')
  requireValue(Array.isArray(input.members) && input.members.length >= 2, 'Dominance comparison requires at least two members.')
  const memberIds = new Set<RecordId>()
  for (const member of input.members) {
    requireValue(identifier(member?.id) && !memberIds.has(member.id), 'Member IDs must be valid and unique.')
    memberIds.add(member.id)
  }
  const selectedId = input.selectedId ?? null
  requireValue(selectedId === null || memberIds.has(selectedId), 'Selected item must belong to the current comparison.')
  const members = Array.from(input.members, ({ id, color, dominates }): SkyLensDominationMember => {
    requireValue(hex(color), `Member ${id} requires a hex color.`)
    if (dominates === null) return Object.freeze({ id, color, dominates })
    requireValue(Array.isArray(dominates), `Member ${id} requires a dominance set of record IDs or null.`)
    const targetIds = new Set<RecordId>()
    for (const targetId of dominates) {
      requireValue(identifier(targetId), `Member ${id} has an invalid dominated record ID.`)
      requireValue(!memberIds.has(targetId), `Member ${id} has a dominance set containing skyline member ${targetId}.`)
      targetIds.add(targetId)
    }
    return Object.freeze({ id, color, dominates: Object.freeze([...targetIds]) })
  })
  return Object.freeze({ id: input.id, selectedId, members: Object.freeze(members) })
}

function displayedPoint(x: number, y: number, transform: Transform | null) {
  const [sx, sy, tx, ty] = transform ?? [1, 1, 0, 0]
  requireValue([x, y, x * sx + tx, y * sy + ty].every(Number.isFinite), 'Drawing positions must be finite display coordinates.')
}

function checkBounds(center: Point, radii: Point, transform: Transform | null, strokeWidth: number) {
  const [x, y] = center
  const [rx, ry] = radii
  const margin = strokeWidth * 5
  displayedPoint(x - rx - margin, y - ry - margin, transform)
  displayedPoint(x + rx + margin, y + ry + margin, transform)
}

function circleBoundary(centerPx: Point, radiusPx: number, startAngleDeg: number, signedSweepDeg: number): ArcBoundary {
  requireValue(nonnegative(radiusPx), 'Drawing radius must be finite and nonnegative.')
  requireValue(Number.isFinite(startAngleDeg) && Number.isFinite(signedSweepDeg) && Math.abs(signedSweepDeg) <= 360,
    'Arc edges need finite start angles and signed sweeps within one turn.')
  return Object.freeze({ centerPx, radiusPx, startAngleDeg, signedSweepDeg })
}

function ovalArc(center: Point, radii: Point, startAngleDeg: number, sweep: number) {
  const start = startAngleDeg % 360
  const [rx, ry] = radii
  const at = (angle: number) => {
    const { x, y } = polar(0, 0, 1, angle)
    return `${center[0] + x * rx} ${center[1] + y * ry}`
  }
  const first = at(start)
  // Large arcs approach coincident endpoints at a full turn. Split before SVG loses their direction.
  const parts = Math.abs(sweep) > 270 ? 2 : 1
  const step = sweep / parts
  let commands = ''
  for (let part = 1; part <= parts; part++) {
    const end = part === parts && Math.abs(sweep) === 360 ? first : at(start + part * step)
    commands += ` A ${rx} ${ry} 0 ${Math.abs(step) > 180 ? 1 : 0} ${step > 0 ? 1 : 0} ${end}`
  }
  return { first, commands }
}

function sectorPath(boundaries: readonly ArcBoundary[]) {
  const [outer, inner] = boundaries as readonly [ArcBoundary, ArcBoundary?]
  const start = outer.startAngleDeg % 360
  const sweep = outer.signedSweepDeg
  if (inner && inner.centerPx === outer.centerPx && sweep > 0 && sweep <= 270 && start + sweep > start) {
    return annularPath(...outer.centerPx, outer.radiusPx, inner.radiusPx, start, start + sweep)
  }
  const outside = ovalArc(outer.centerPx, [outer.radiusPx, outer.radiusPx], start, sweep)
  const outsidePath = `M ${outside.first}${outside.commands}`
  if (inner) {
    const inside = ovalArc(inner.centerPx, [inner.radiusPx, inner.radiusPx], inner.startAngleDeg, inner.signedSweepDeg)
    if (Math.abs(sweep) === 360 && Math.abs(inner.signedSweepDeg) === 360) {
      return `${outsidePath} Z M ${inside.first}${inside.commands} Z`
    }
    return `${outsidePath} L ${inside.first}${inside.commands} Z`
  }
  return Math.abs(sweep) === 360 ? `${outsidePath} Z` : `${outsidePath} L ${outer.centerPx.join(' ')} Z`
}

function pathForSector(
  memberId: RecordId, role: SectorRole, boundaries: ArcBoundary[],
  style: Omit<PathPaint, 'd'>, transform: Transform | null, sourceSeq: number | null = null,
): SkyLensDominationPath {
  for (const { centerPx, radiusPx } of boundaries) checkBounds(centerPx, [radiusPx, radiusPx], transform, style.strokeWidth)
  const d = sectorPath(boundaries)
  return Object.freeze({
    kind: 'sector', id: JSON.stringify([memberId, role, sourceSeq]), memberId, role, sourceSeq,
    boundaries: Object.freeze(boundaries), ...style, d,
  })
}

function rgb(value: RGB): string {
  requireValue(finiteTuple(value, 3) && value.every(channel => Number.isInteger(channel) && channel >= 0 && channel <= 255),
    'Source colors require three integer channels in 0–255.')
  return `rgb(${value.join(', ')})`
}

function observedPaint(fill: RGB | null | undefined, stroke: SkyLensDominationSourceStroke | null | undefined) {
  const fillColor = fill == null ? 'none' : rgb(fill)
  if (stroke == null) {
    return { fill: fillColor, stroke: 'none', strokeWidth: 0, strokeOpacity: 1, lineCap: 'butt', lineJoin: 'miter' } as const
  }
  const { widthPx, opacity, cap, join, dashPatternPdfPoints } = stroke
  requireValue(nonnegative(widthPx) && nonnegative(opacity) && opacity <= 1, 'Invalid source stroke width or opacity.')
  requireValue(finiteTuple(cap, 3) && cap.every(value => value === cap[0]) &&
    Number.isInteger(cap[0]) && cap[0] >= 0 && cap[0] <= 2, 'Invalid source endpoint style.')
  requireValue(Number.isInteger(join) && join >= 0 && join <= 2, 'Invalid source line join.')
  requireValue(dashPatternPdfPoints === '[] 0', 'Source dominance outline must be solid.')
  return {
    fill: fillColor, stroke: rgb(stroke.rgb), strokeWidth: widthPx, strokeOpacity: opacity,
    lineCap: lineCaps[cap[0]]!, lineJoin: lineJoins[join]!,
  }
}

function copyBoundary(arc: ArcBoundary): ArcBoundary {
  return circleBoundary(point(arc.centerPx, 'Source arc center requires two finite coordinates.'), arc.radiusPx, arc.startAngleDeg, arc.signedSweepDeg)
}

function sourcePaths(sectors: SkyLensDominationSourceDisplay['paintOrderedSectors'], transform: Transform | null) {
  requireValue(Array.isArray(sectors) && sectors.length > 0, 'Supply source sectors in drawing order.')
  let lastSeq = -1
  const paths: SkyLensDominationPath[] = []
  for (const sector of sectors) {
    const { point: memberId, role, sourceSeq, fillRgb, stroke } = sector
    requireValue(identifier(memberId), 'Invalid source sector member ID.')
    requireValue(Number.isSafeInteger(sourceSeq) && sourceSeq > lastSeq, 'Invalid source sector drawing order.')
    lastSeq = sourceSeq
    let boundaries: ArcBoundary[]
    if (role === 'selected-outer') {
      requireValue(Array.isArray(sector.boundariesOuterThenInner) && sector.boundariesOuterThenInner.length === 2,
        'Source selection needs separate outer and inner arcs.')
      boundaries = Array.from(sector.boundariesOuterThenInner, copyBoundary)
    } else {
      requireValue(role === 'outer' || role === 'inner', 'Invalid source sector type.')
      boundaries = [circleBoundary(point(sector.centerPx, 'Source arc center requires two finite coordinates.'),
        sector.outerRadiusPx, sector.startAngleDeg, sector.signedSweepDeg)]
    }
    if (boundaries.some(boundary => boundary.radiusPx === 0 || boundary.signedSweepDeg === 0)) continue
    paths.push(pathForSector(memberId, role, boundaries, observedPaint(fillRgb, stroke), transform, sourceSeq))
  }
  return Object.freeze(paths)
}

function sourceContext(mark: SkyLensDominationContextMark, transform: Transform | null): ContextPath | ContextText {
  const { id, role, sourceSeq, kind } = mark
  requireValue(identifier(id) && identifier(role) && Number.isSafeInteger(sourceSeq) && sourceSeq >= 0,
    'Source context requires a valid ID, layer and drawing order.')
  const identity = { id: `context:${id}`, role, sourceSeq }
  if (kind === 'text') {
    const { text, fontSizePx, fontFamily, fontWeight, rotateDeg, textAnchor } = mark
    requireValue(identifier(text) && Number.isFinite(fontSizePx) && fontSizePx > 0, 'Invalid source text or font size.')
    requireValue(fontFamily === undefined || identifier(fontFamily), 'Invalid source font.')
    requireValue(fontWeight === undefined || identifier(fontWeight) || Number.isFinite(fontWeight), 'Invalid source text weight.')
    requireValue(rotateDeg === undefined || Number.isFinite(rotateDeg), 'Invalid source text angle.')
    requireValue(textAnchor === undefined || ['start', 'middle', 'end'].includes(textAnchor), 'Invalid source text alignment.')
    const positionPx = point(mark.positionPx, 'Source text requires two finite coordinates.')
    checkBounds(positionPx, [fontSizePx * text.length, fontSizePx], transform, 0)
    return Object.freeze({
      kind: 'context-text', ...identity, positionPx, text, fontSizePx, fontFamily, fontWeight,
      rotateDeg, textAnchor, fill: rgb(mark.fillRgb),
    })
  }
  const style = observedPaint(mark.fillRgb, mark.stroke)
  let d: string
  if (kind === 'arc') {
    const center = point(mark.centerPx, 'Source context arc center requires two finite coordinates.')
    const radii = point(mark.radiiPx, 'Source context arc edge requires two finite radii.')
    const { startAngleDeg, signedSweepDeg } = circleBoundary(center, radii[0], mark.startAngleDeg, mark.signedSweepDeg)
    requireValue(radii[0] > 0 && radii[1] > 0 && signedSweepDeg !== 0, 'Source context arc edge requires positive radius and nonzero angle.')
    requireValue(mark.closeToCenter === undefined || mark.closeToCenter === true, 'Invalid source context arc closure option.')
    checkBounds(center, radii, transform, style.strokeWidth)
    const arc = ovalArc(center, radii, startAngleDeg, signedSweepDeg)
    d = `M ${arc.first}${arc.commands}`
    if (Math.abs(signedSweepDeg) === 360) d += ' Z'
    else if (mark.closeToCenter) d += ` L ${center.join(' ')} Z`
  } else {
    requireValue(kind === 'line' || kind === 'polyline' || kind === 'polygon', 'Invalid source context type.')
    const points = mark.points
    requireValue(Array.isArray(points) && (kind === 'line' ? points.length === 2 : points.length >= (kind === 'polygon' ? 3 : 2)),
      'Invalid source segment or polygon endpoint count.')
    const positions = Array.from(points, input => {
      const p = point(input, 'Source context endpoints require two finite coordinates.')
      checkBounds(p, [0, 0], transform, style.strokeWidth)
      return p.join(' ')
    })
    d = `M ${positions.join(' L ')}${kind === 'polygon' ? ' Z' : ''}`
  }
  return Object.freeze({ kind: 'context-path', ...identity, ...style, d })
}

function sourceContent(display: SkyLensDominationSourceDisplay, transform: Transform | null): DominationContent {
  requireValue(identifier(display?.id), 'Source dominance display requires an ID.')
  requireValue(display.rawDominatingScores === null && display.rawUnionCount === null && display.rawExclusiveCounts === null,
    'Source dominance scores, union counts and exclusive counts must remain unknown.')
  const paths = sourcePaths(display.paintOrderedSectors, transform)
  let paint: DominationContent['paint'] = paths
  if (display.context !== undefined) {
    requireValue(Array.isArray(display.context), 'Source context must be an array of drawing primitives.')
    const context = Array.from(display.context, mark => sourceContext(mark, transform))
    requireValue(new Set(context.map(mark => mark.id)).size === context.length, 'Source context IDs must be unique.')
    paint = Object.freeze([...paths, ...context].sort((a, b) => a.sourceSeq! - b.sourceSeq!))
  }
  return { ...unknownStatistics, status: 'ready', record: null, displayId: display.id, paths, paint }
}

function recordPaths(
  record: SkyLensDominationRecord, members: readonly MemberGeometry[], center: Point, innerRadiusPx: number,
  options: SkyLensDominationOptions, style: Readonly<SkyLensDominationStyle>,
) {
  const paths: SkyLensDominationPath[] = []
  let selectedPath: SkyLensDominationPath | null = null
  members.forEach(({ id, startAngleDeg, innerSweepDeg, outerSweepDeg }, index) => {
    if (startAngleDeg === null || innerSweepDeg === null || outerSweepDeg === null) return
    const fill = record.members[index]!.color
    const regularPaint = { fill, stroke: style.stroke, strokeWidth: style.strokeWidth,
      strokeOpacity: 1, lineCap: 'butt', lineJoin: 'miter' } as const
    if (innerRadiusPx > 0 && innerSweepDeg > 0) {
      paths.push(pathForSector(id, 'inner', [circleBoundary(center, innerRadiusPx, startAngleDeg, innerSweepDeg)], regularPaint, null))
    }
    if (options.outerBandThicknessPx === 0 || outerSweepDeg === 0) return
    const selected = id === record.selectedId
    const bisector = startAngleDeg + innerSweepDeg / 2
    const start = bisector - outerSweepDeg / 2
    const shifted = selected ? polar(...center, options.selectedOffsetPx, bisector) : null
    const outerCenter = shifted ? point([shifted.x, shifted.y], 'Selected circle center requires finite coordinates.') : center
    const boundaries = [circleBoundary(outerCenter, innerRadiusPx + options.outerBandThicknessPx, start, outerSweepDeg)]
    if (innerRadiusPx > 0) boundaries.push(circleBoundary(outerCenter, innerRadiusPx, start + outerSweepDeg, -outerSweepDeg))
    if (selected) {
      selectedPath = pathForSector(id, 'selected-outer', boundaries,
        { ...regularPaint, stroke: style.selectedStroke, strokeWidth: style.selectedStrokeWidth }, null)
    } else {
      paths.push(pathForSector(id, 'outer', boundaries, regularPaint, null))
    }
  })
  if (selectedPath) paths.push(selectedPath)
  return Object.freeze(paths)
}

function recordContent(
  input: SkyLensDominationRecord, options: SkyLensDominationOptions, center: Point, style: Readonly<SkyLensDominationStyle>,
): DominationContent {
  validateOptions(options)
  const record = checkedRecord(input)
  const scoreByMember = Object.freeze(Object.fromEntries(record.members.map(
    ({ id, dominates }) => [id, dominates?.length ?? null],
  )))
  if (record.members.some(member => member.dominates === null)) {
    const members = Object.freeze(record.members.map(({ id }) => Object.freeze({
      id, startAngleDeg: null, innerSweepDeg: null, outerSweepDeg: null,
      outerDenominator: null, outerAngleBudgetDeg: null,
    })))
    return {
      ...unknownStatistics, record, displayId: null, status: 'unknown', scoreByMember, members, paths: noPaths, paint: noPaths,
    }
  }
  const occurrences = new Map<RecordId, number>()
  let totalScore = 0
  for (const { dominates } of record.members) {
    totalScore += dominates!.length
    for (const targetId of dominates!) occurrences.set(targetId, (occurrences.get(targetId) ?? 0) + 1)
  }
  const unionIds = Object.freeze([...occurrences.keys()])
  const unionCount = unionIds.length
  const exclusiveIdsByMember = Object.freeze(Object.fromEntries(record.members.map(({ id, dominates }) =>
    [id, Object.freeze(dominates!.filter(targetId => occurrences.get(targetId) === 1))],
  )))
  const exclusiveCountByMember = Object.freeze(Object.fromEntries(record.members.map(({ id }) => [id, exclusiveIdsByMember[id]!.length])))
  const [minCount, maxCount] = options.unionCountDomain
  requireValue(unionCount === 0 || (unionCount >= minCount && unionCount <= maxCount), 'Union count outside fixed range.')
  const [minRadius, maxRadius] = options.innerRadiusRangePx
  const radiusFraction = (unionCount - minCount) / (maxCount - minCount)
  const innerRadiusPx = unionCount === 0 ? 0 : minRadius + (maxRadius - minRadius) * radiusFraction
  const start = options.startAngleDeg % 360
  let priorScores = 0
  const members = Object.freeze(record.members.map(({ id }): MemberGeometry => {
    const score = scoreByMember[id]!
    const startAngleDeg = start + (totalScore === 0 ? 0 : 360 * priorScores / totalScore)
    const innerSweepDeg = totalScore === 0 ? 0 : 360 * score / totalScore
    priorScores += score
    const exclusive = exclusiveCountByMember[id]!
    const outerDenominator = options.outerDenominator === 'union' ? unionCount
      : options.outerDenominator === 'member-score' ? score : options.outerDenominator
    requireValue(outerDenominator >= exclusive, `Member ${id} has an outer arc denominator smaller than its exclusive count.`)
    const outerAngleBudgetDeg = options.outerAngleBudgetDeg === 'member-sector' ? innerSweepDeg : options.outerAngleBudgetDeg
    const outerSweepDeg = exclusive === 0 ? 0 : exclusive / outerDenominator * outerAngleBudgetDeg
    return Object.freeze({ id, startAngleDeg, innerSweepDeg, outerSweepDeg, outerDenominator, outerAngleBudgetDeg })
  }))
  const paths = totalScore === 0 ? noPaths : recordPaths(record, members, center, innerRadiusPx, options, style)
  return {
    record, displayId: null, status: totalScore === 0 ? 'empty' : 'ready',
    scoreByMember, unionIds, unionCount, exclusiveIdsByMember, exclusiveCountByMember, innerRadiusPx, members, paths, paint: paths,
  }
}

export function defaultSkyLensDominationLayout(): SkyLensDominationLayout {
  return { frame: [240, 240], center: [120, 120] }
}

export function defaultSkyLensDominationStyle(): SkyLensDominationStyle {
  return { background: '#ffffff', stroke: '#ffffff', strokeWidth: 1, selectedStroke: '#151515', selectedStrokeWidth: 2 }
}

export function skylensDominationGeometry(data: SkyLensDominationData): SkyLensDominationGeometry {
  requireValue(data?.inputKind === 'record' || data?.inputKind === 'display-proxy', 'Invalid dominance input type.')
  const { inputKind } = data
  const nativeFrame = frameSize(data.layout?.frame)
  const center = point(data.layout?.center, 'Dominance plot center requires two finite coordinates.')
  const style = copyStyle(data.style)
  let frame = nativeFrame
  let transform: Transform | null = null
  let clipBox: ClipBox | null = null
  let content: DominationContent
  if (inputKind === 'record') {
    requireValue(data.sourceViewport == null && data.sourceDisplay == null, 'Raw records must be independent of source display settings.')
    content = recordContent(data.record, data.options, center, style)
  } else {
    requireValue(data.record === null && data.options == null, 'Keep source display parameters separate from raw records and calibration.')
    const viewport = data.sourceViewport
    if (viewport != null) {
      requireValue(viewport.clipToFrame === undefined || viewport.clipToFrame === true, 'Retain the fixed crop in the source viewport.')
      frame = frameSize(viewport.frame)
      const t = viewport.transform
      requireValue(finiteTuple(t, 4) && t[0] > 0 && t[1] > 0, 'Supply finite positive scaling and finite translation for the source viewport.')
      transform = Object.freeze([t[0], t[1], t[2], t[3]] as const)
      const box = viewport.clipBox
      if (box !== undefined) {
        requireValue(finiteTuple(box, 4) && box[2] > box[0] && box[3] > box[1] &&
          Number.isFinite(box[2] - box[0]) && Number.isFinite(box[3] - box[1]), 'Source crop must be a finite rectangle of positive area.')
        displayedPoint(box[0], box[1], transform)
        displayedPoint(box[2], box[3], transform)
        clipBox = Object.freeze([box[0], box[1], box[2], box[3]] as const)
      }
    }
    content = sourceContent(data.sourceDisplay, transform)
  }
  return Object.freeze({
    ...content, inputKind, recordId: content.record?.id ?? null, frame, center, style,
    viewBox: `0 0 ${frame[0]} ${frame[1]}`, transform, clipBox,
  })
}

export function skylensDominationWithRecord(
  _template: SkyLensDominationData, record: SkyLensDominationRecord, options: SkyLensDominationOptions,
  layout = defaultSkyLensDominationLayout(), style = defaultSkyLensDominationStyle(),
): SkyLensDominationRecordData {
  return {
    inputKind: 'record',
    record: {
      id: record.id, selectedId: record.selectedId,
      members: record.members.map(({ id, color, dominates }) => ({ id, color, dominates: dominates && [...dominates] })),
    },
    options: {
      startAngleDeg: options.startAngleDeg, unionCountDomain: [...options.unionCountDomain],
      innerRadiusRangePx: [...options.innerRadiusRangePx], outerBandThicknessPx: options.outerBandThicknessPx,
      selectedOffsetPx: options.selectedOffsetPx, outerDenominator: options.outerDenominator, outerAngleBudgetDeg: options.outerAngleBudgetDeg,
    },
    layout: { frame: [...layout.frame], center: [...layout.center] },
    style: {
      background: style.background, stroke: style.stroke, strokeWidth: style.strokeWidth,
      selectedStroke: style.selectedStroke, selectedStrokeWidth: style.selectedStrokeWidth,
    },
  }
}

export function resolveSkyLensDominationGlyph(
  data: SkyLensDominationData, previous?: SkyLensDominationRenderResult,
): SkyLensDominationRenderResult {
  try {
    return { geometry: skylensDominationGeometry(data), error: '' }
  } catch (error) {
    return { geometry: previous?.geometry ?? null, error: error instanceof Error ? error.message : String(error) }
  }
}
