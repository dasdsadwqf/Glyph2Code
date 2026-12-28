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
  const result = point(input, '支配图画框须有两个有限尺寸。')
  requireValue(result[0] > 0 && result[1] > 0, '支配图画框宽、高须大于零。')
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
  requireValue([background, stroke, selectedStroke].every(hex), '支配图颜色须为十六进制颜色。')
  requireValue([strokeWidth, selectedStrokeWidth].every(nonnegative), '支配图线宽须为有限非负数。')
  return Object.freeze({ background, stroke, strokeWidth, selectedStroke, selectedStrokeWidth })
}

function validateOptions(options: SkyLensDominationOptions) {
  const { startAngleDeg, unionCountDomain, innerRadiusRangePx, outerBandThicknessPx,
    selectedOffsetPx, outerDenominator, outerAngleBudgetDeg } = options
  requireValue(Number.isFinite(startAngleDeg), '内扇区起始角须有限。')
  requireValue(finiteTuple(unionCountDomain, 2) && unionCountDomain.every(Number.isSafeInteger) &&
    unionCountDomain[0] >= 0 && unionCountDomain[1] > unionCountDomain[0], '并集计数域须为递增的非负整数。')
  requireValue(finiteTuple(innerRadiusRangePx, 2) && innerRadiusRangePx[0] >= 0 &&
    innerRadiusRangePx[1] >= innerRadiusRangePx[0], '内半径范围须为有限、非递减的非负数。')
  requireValue([outerBandThicknessPx, selectedOffsetPx].every(nonnegative), '外环厚度、选中偏移须为有限非负数。')
  requireValue(outerDenominator === 'union' || outerDenominator === 'member-score' ||
    (Number.isFinite(outerDenominator) && outerDenominator > 0), '外弧分母须明确指定为并集、成员得分或正的有限总体值。')
  requireValue(outerAngleBudgetDeg === 'member-sector' || (nonnegative(outerAngleBudgetDeg) && outerAngleBudgetDeg <= 360),
    '外弧角度预算须明确指定为所在内扇区角度或 0–360 度。')
}

function checkedRecord(input: SkyLensDominationRecord): SkyLensDominationRecord {
  requireValue(identifier(input?.id), '比较记录须有有效标识。')
  requireValue(Array.isArray(input.members) && input.members.length >= 2, '支配比较需要至少两名成员。')
  const memberIds = new Set<RecordId>()
  for (const member of input.members) {
    requireValue(identifier(member?.id) && !memberIds.has(member.id), '成员标识须有效且唯一。')
    memberIds.add(member.id)
  }
  const selectedId = input.selectedId ?? null
  requireValue(selectedId === null || memberIds.has(selectedId), '选中项须是当前比较的成员。')
  const members = Array.from(input.members, ({ id, color, dominates }): SkyLensDominationMember => {
    requireValue(hex(color), `成员 ${id} 的颜色须为十六进制颜色。`)
    if (dominates === null) return Object.freeze({ id, color, dominates })
    requireValue(Array.isArray(dominates), `成员 ${id} 的支配集合须是记录标识数组或 null。`)
    const targetIds = new Set<RecordId>()
    for (const targetId of dominates) {
      requireValue(identifier(targetId), `成员 ${id} 的被支配记录标识无效。`)
      requireValue(!memberIds.has(targetId), `成员 ${id} 的支配集合含 skyline 成员 ${targetId}。`)
      targetIds.add(targetId)
    }
    return Object.freeze({ id, color, dominates: Object.freeze([...targetIds]) })
  })
  return Object.freeze({ id: input.id, selectedId, members: Object.freeze(members) })
}

function displayedPoint(x: number, y: number, transform: Transform | null) {
  const [sx, sy, tx, ty] = transform ?? [1, 1, 0, 0]
  requireValue([x, y, x * sx + tx, y * sy + ty].every(Number.isFinite), '绘制位置须为有限显示坐标。')
}

function checkBounds(center: Point, radii: Point, transform: Transform | null, strokeWidth: number) {
  const [x, y] = center
  const [rx, ry] = radii
  const margin = strokeWidth * 5
  displayedPoint(x - rx - margin, y - ry - margin, transform)
  displayedPoint(x + rx + margin, y + ry + margin, transform)
}

function circleBoundary(centerPx: Point, radiusPx: number, startAngleDeg: number, signedSweepDeg: number): ArcBoundary {
  requireValue(nonnegative(radiusPx), '绘制半径须为有限非负数。')
  requireValue(Number.isFinite(startAngleDeg) && Number.isFinite(signedSweepDeg) && Math.abs(signedSweepDeg) <= 360,
    '弧边需要有限起始角和不超过整圆的有符号角度。')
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
    '原图颜色须有三个 0–255 的整数通道。')
  return `rgb(${value.join(', ')})`
}

function observedPaint(fill: RGB | null | undefined, stroke: SkyLensDominationSourceStroke | null | undefined) {
  const fillColor = fill == null ? 'none' : rgb(fill)
  if (stroke == null) {
    return { fill: fillColor, stroke: 'none', strokeWidth: 0, strokeOpacity: 1, lineCap: 'butt', lineJoin: 'miter' } as const
  }
  const { widthPx, opacity, cap, join, dashPatternPdfPoints } = stroke
  requireValue(nonnegative(widthPx) && nonnegative(opacity) && opacity <= 1, '原图线宽或透明度无效。')
  requireValue(finiteTuple(cap, 3) && cap.every(value => value === cap[0]) &&
    Number.isInteger(cap[0]) && cap[0] >= 0 && cap[0] <= 2, '原图端点样式无效。')
  requireValue(Number.isInteger(join) && join >= 0 && join <= 2, '原图线段连接样式无效。')
  requireValue(dashPatternPdfPoints === '[] 0', '支配图来源描边须为实线。')
  return {
    fill: fillColor, stroke: rgb(stroke.rgb), strokeWidth: widthPx, strokeOpacity: opacity,
    lineCap: lineCaps[cap[0]]!, lineJoin: lineJoins[join]!,
  }
}

function copyBoundary(arc: ArcBoundary): ArcBoundary {
  return circleBoundary(point(arc.centerPx, '原图弧心须为两个有限坐标。'), arc.radiusPx, arc.startAngleDeg, arc.signedSweepDeg)
}

function sourcePaths(sectors: SkyLensDominationSourceDisplay['paintOrderedSectors'], transform: Transform | null) {
  requireValue(Array.isArray(sectors) && sectors.length > 0, '原图须提供按绘制顺序排列的扇区。')
  let lastSeq = -1
  const paths: SkyLensDominationPath[] = []
  for (const sector of sectors) {
    const { point: memberId, role, sourceSeq, fillRgb, stroke } = sector
    requireValue(identifier(memberId), '原图扇区成员标识无效。')
    requireValue(Number.isSafeInteger(sourceSeq) && sourceSeq > lastSeq, '原图扇区绘制顺序无效。')
    lastSeq = sourceSeq
    let boundaries: ArcBoundary[]
    if (role === 'selected-outer') {
      requireValue(Array.isArray(sector.boundariesOuterThenInner) && sector.boundariesOuterThenInner.length === 2,
        '原图选中弧须提供独立的外弧和内弧。')
      boundaries = Array.from(sector.boundariesOuterThenInner, copyBoundary)
    } else {
      requireValue(role === 'outer' || role === 'inner', '原图扇区类型无效。')
      boundaries = [circleBoundary(point(sector.centerPx, '原图弧心须为两个有限坐标。'),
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
    '原图上下文须有有效标识、层和绘制顺序。')
  const identity = { id: `context:${id}`, role, sourceSeq }
  if (kind === 'text') {
    const { text, fontSizePx, fontFamily, fontWeight, rotateDeg, textAnchor } = mark
    requireValue(identifier(text) && Number.isFinite(fontSizePx) && fontSizePx > 0, '原图文字或字号无效。')
    requireValue(fontFamily === undefined || identifier(fontFamily), '原图字体无效。')
    requireValue(fontWeight === undefined || identifier(fontWeight) || Number.isFinite(fontWeight), '原图文字字重无效。')
    requireValue(rotateDeg === undefined || Number.isFinite(rotateDeg), '原图文字角度无效。')
    requireValue(textAnchor === undefined || ['start', 'middle', 'end'].includes(textAnchor), '原图文字对齐方式无效。')
    const positionPx = point(mark.positionPx, '原图文字位置须为两个有限坐标。')
    checkBounds(positionPx, [fontSizePx * text.length, fontSizePx], transform, 0)
    return Object.freeze({
      kind: 'context-text', ...identity, positionPx, text, fontSizePx, fontFamily, fontWeight,
      rotateDeg, textAnchor, fill: rgb(mark.fillRgb),
    })
  }
  const style = observedPaint(mark.fillRgb, mark.stroke)
  let d: string
  if (kind === 'arc') {
    const center = point(mark.centerPx, '原图上下文弧心须为两个有限坐标。')
    const radii = point(mark.radiiPx, '原图上下文弧边须有两个有限半径。')
    const { startAngleDeg, signedSweepDeg } = circleBoundary(center, radii[0], mark.startAngleDeg, mark.signedSweepDeg)
    requireValue(radii[0] > 0 && radii[1] > 0 && signedSweepDeg !== 0, '原图上下文弧边须有正半径和非零角度。')
    requireValue(mark.closeToCenter === undefined || mark.closeToCenter === true, '原图上下文弧边闭合选项无效。')
    checkBounds(center, radii, transform, style.strokeWidth)
    const arc = ovalArc(center, radii, startAngleDeg, signedSweepDeg)
    d = `M ${arc.first}${arc.commands}`
    if (Math.abs(signedSweepDeg) === 360) d += ' Z'
    else if (mark.closeToCenter) d += ` L ${center.join(' ')} Z`
  } else {
    requireValue(kind === 'line' || kind === 'polyline' || kind === 'polygon', '原图上下文类型无效。')
    const points = mark.points
    requireValue(Array.isArray(points) && (kind === 'line' ? points.length === 2 : points.length >= (kind === 'polygon' ? 3 : 2)),
      '原图线段或多边形的端点数量无效。')
    const positions = Array.from(points, input => {
      const p = point(input, '原图上下文端点须为两个有限坐标。')
      checkBounds(p, [0, 0], transform, style.strokeWidth)
      return p.join(' ')
    })
    d = `M ${positions.join(' L ')}${kind === 'polygon' ? ' Z' : ''}`
  }
  return Object.freeze({ kind: 'context-path', ...identity, ...style, d })
}

function sourceContent(display: SkyLensDominationSourceDisplay, transform: Transform | null): DominationContent {
  requireValue(identifier(display?.id), '原图支配展示须有标识。')
  requireValue(display.rawDominatingScores === null && display.rawUnionCount === null && display.rawExclusiveCounts === null,
    '原图的支配得分、并集数和独占数须保留未知。')
  const paths = sourcePaths(display.paintOrderedSectors, transform)
  let paint: DominationContent['paint'] = paths
  if (display.context !== undefined) {
    requireValue(Array.isArray(display.context), '原图上下文须为绘制图元数组。')
    const context = Array.from(display.context, mark => sourceContext(mark, transform))
    requireValue(new Set(context.map(mark => mark.id)).size === context.length, '原图上下文标识须唯一。')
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
    const outerCenter = shifted ? point([shifted.x, shifted.y], '选中圆心须为有限坐标。') : center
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
  requireValue(unionCount === 0 || (unionCount >= minCount && unionCount <= maxCount), '并集数超出固定计数域。')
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
    requireValue(outerDenominator >= exclusive, `成员 ${id} 的外弧分母小于独占计数。`)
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
  requireValue(data?.inputKind === 'record' || data?.inputKind === 'display-proxy', '支配图输入类型无效。')
  const { inputKind } = data
  const nativeFrame = frameSize(data.layout?.frame)
  const center = point(data.layout?.center, '支配图中心须为两个有限坐标。')
  const style = copyStyle(data.style)
  let frame = nativeFrame
  let transform: Transform | null = null
  let clipBox: ClipBox | null = null
  let content: DominationContent
  if (inputKind === 'record') {
    requireValue(data.sourceViewport == null && data.sourceDisplay == null, '原始记录须独立于原图展示参数。')
    content = recordContent(data.record, data.options, center, style)
  } else {
    requireValue(data.record === null && data.options == null, '原图展示参数须独立于原始记录及标定。')
    const viewport = data.sourceViewport
    if (viewport != null) {
      requireValue(viewport.clipToFrame === undefined || viewport.clipToFrame === true, '原图视口须保留固定裁切框。')
      frame = frameSize(viewport.frame)
      const t = viewport.transform
      requireValue(finiteTuple(t, 4) && t[0] > 0 && t[1] > 0, '原图视口须提供有限的正缩放和平移。')
      transform = Object.freeze([t[0], t[1], t[2], t[3]] as const)
      const box = viewport.clipBox
      if (box !== undefined) {
        requireValue(finiteTuple(box, 4) && box[2] > box[0] && box[3] > box[1] &&
          Number.isFinite(box[2] - box[0]) && Number.isFinite(box[3] - box[1]), '原图裁切框须为有限正面积矩形。')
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
