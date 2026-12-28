import { polar } from '../_shared/smartadp.ts'

const axisIds = ['I', 'II', 'III', 'IV', 'V', 'VI'] as const
export type SkyLensComparisonRadarAxisId = typeof axisIds[number]
export type SkyLensComparisonRadarVariant = 'radar' | 'encoding-popup' | 'exclusive-popup'

type AxisId = SkyLensComparisonRadarAxisId
type Point = readonly [number, number]
type Box = readonly [number, number, number, number]
type Rgb = readonly [number, number, number]
type AxisValues = Partial<Record<AxisId, number | null>>
type LineCap = 'butt' | 'round' | 'square'
type LineJoin = 'miter' | 'round' | 'bevel'

export interface SkyLensComparisonRadarLayout {
  frame: Point
  center: Point
}

export interface SkyLensComparisonRadarStroke {
  color: string
  width: number
  opacity?: number
}

export interface SkyLensComparisonRadarStyle {
  background: string
  axisStroke: SkyLensComparisonRadarStroke
  profileStrokeWidth: number
  exclusiveStroke: SkyLensComparisonRadarStroke
  scoreStroke: SkyLensComparisonRadarStroke
  flowFill: string
  flowOpacity: number
  labelFill: string
  labelSize: number
  labelGap: number
}

export interface SkyLensComparisonRadarSample {
  id: string
  attrsByAxis: AxisValues
}

export interface SkyLensComparisonRadarRecord extends SkyLensComparisonRadarSample {
  ranksByAxis: AxisValues
  score: number | null
}

interface RadiusScale {
  domain: Point
  range: Point
}

export interface SkyLensComparisonRadarAxis {
  domain: Point
  rankRadius: RadiusScale
  length: number
  label?: string
  stroke?: SkyLensComparisonRadarStroke
  flow?: {
    binEdges: readonly number[]
    /** Full width in logical px per count, independent of the visible cohort. */
    widthPerCount: number
    fill?: string
  }
}

export interface SkyLensComparisonRadarOptions {
  axesById: Readonly<Record<AxisId, SkyLensComparisonRadarAxis>>
  axisOrder?: readonly AxisId[]
  axisAnglesDeg?: readonly number[]
  scoreRadius: RadiusScale
  profileColorsById: Readonly<Record<string, string>>
  flowRecords?: readonly SkyLensComparisonRadarSample[] | null
  skylineProfiles?: readonly SkyLensComparisonRadarRecord[]
  exclusiveIds?: readonly string[] | null
  recordById?: Readonly<Record<string, SkyLensComparisonRadarSample>>
}

export interface SkyLensComparisonRadarSourceStroke {
  rgb: Rgb
  widthPx: number
  opacity: number
  cap: Rgb
  join: number
  dashPatternPdfPoints: string
}

interface SourceAxis {
  angleDeg: number
  lengthPx: number
  startPx: Point
  endPx: Point
  sourceSeq: number
  stroke: SkyLensComparisonRadarSourceStroke
}

interface SourceEllipse {
  centerPx: Point
  radiiPx: Point
  sourceSeq: number
}

interface SourceVertex {
  positionPx: Point
  rankCircle?: SourceEllipse
}

interface SourceComposite {
  opacity: number
  mode: string
  pdfBox?: Box
}

interface WidthSample {
  readonly distancePx: number
  readonly leftPx: number
  readonly rightPx: number
}

interface SourceFlow {
  sourceSeq: readonly number[]
  groupCompositeLayers: readonly (readonly SourceComposite[])[]
  fillRgb: Rgb
  outline: SkyLensComparisonRadarSourceStroke | null
  signedWidthSamplesPx: readonly WidthSample[]
}

interface SourceProfile {
  point: string | null
  sourceSeq: readonly number[]
  verticesClockwiseFromTop: readonly SourceVertex[]
  stroke: SkyLensComparisonRadarSourceStroke
  rawAttributes: null
  groupCompositeLayers?: readonly SourceComposite[]
}

interface SourceContextIdentity {
  id: string
  role: string
  sourceSeq: number
}

interface SourceContextPaint {
  stroke?: SkyLensComparisonRadarSourceStroke | null
  fillRgb?: Rgb | null
}

export type SkyLensComparisonRadarContextMark = SourceContextIdentity & (
  | ({ kind: 'line' | 'polyline' | 'polygon'; points: readonly Point[] } & SourceContextPaint)
  | ({
      kind: 'arc'; centerPx: Point; radiiPx: Point; startAngleDeg: number; signedSweepDeg: number
      closeToCenter?: true
    } & SourceContextPaint)
  | {
      kind: 'text'; positionPx: Point; text: string; fontSizePx: number; fillRgb: Rgb
      fontFamily?: string; fontWeight?: string | number; rotateDeg?: number; textAnchor?: 'start' | 'middle' | 'end'
    }
)

export interface SkyLensComparisonRadarSourceDisplay {
  id: string
  centerPx: Point
  axesClockwiseFromTop: readonly SourceAxis[]
  attributesClockwiseFromTop?: readonly SourceVertex[]
  attributeLabelsClockwiseFromTop?: readonly string[]
  scoreRing?: SourceEllipse & { stroke: SkyLensComparisonRadarSourceStroke }
  profileStroke?: SkyLensComparisonRadarSourceStroke
  profileSourceSeq?: readonly number[]
  distributionDisplayProxy?: readonly SourceFlow[]
  skylineProfiles?: readonly SourceProfile[]
  visibleExclusiveProfiles?: readonly SourceProfile[]
  visibleExclusiveProfileGroup?: string
  context?: readonly SkyLensComparisonRadarContextMark[]
  rawAttributeValues?: null
  rawRelativeRankings?: null
  rawDominatingScore?: null
  rawDistributionSamples?: null
  rawExclusiveRecordCount?: null
}

export interface SkyLensComparisonRadarSourceViewport {
  frame: Point
  transform: Box
  clipBox?: Box
  clipToFrame?: true
}

interface CommonData {
  variant: SkyLensComparisonRadarVariant
  layout: SkyLensComparisonRadarLayout
  style: SkyLensComparisonRadarStyle
}

export interface SkyLensComparisonRadarRecordData extends CommonData {
  inputKind: 'record'
  record: SkyLensComparisonRadarRecord | null
  options: SkyLensComparisonRadarOptions
  sourceDisplay?: null
  sourceViewport?: null
}

export interface SkyLensComparisonRadarSourceData extends CommonData {
  inputKind: 'display-proxy'
  record: null
  options?: null
  sourceDisplay: SkyLensComparisonRadarSourceDisplay
  sourceViewport?: SkyLensComparisonRadarSourceViewport | null
}

export type SkyLensComparisonRadarData = SkyLensComparisonRadarRecordData | SkyLensComparisonRadarSourceData

interface GeometryStroke {
  readonly color: string
  readonly width: number
  readonly opacity: number
  readonly cap: LineCap
  readonly join: LineJoin
  readonly dashArray: readonly number[]
  readonly dashOffset: number
}

interface GeometryEllipse {
  readonly center: Point
  readonly radii: Point
}

interface GeometryAxis {
  readonly id: AxisId
  readonly angle: number
  readonly length: number
  readonly start: Point
  readonly end: Point
  readonly label: string
}

interface GeometryVertex {
  readonly axisId: AxisId
  readonly value: number | null
  readonly rank: number | null
  readonly position: Point | null
  readonly rankRadius: number | null
  readonly rankCircle: GeometryEllipse | null
}

interface GeometryProfile {
  readonly id: string
  readonly role: 'skyline-profile' | 'exclusive-profile'
  readonly vertices: readonly GeometryVertex[]
  readonly path: string | null
  readonly sourceSeq: readonly number[] | null
}

interface GeometryFlow {
  readonly axisId: AxisId
  readonly validSampleCount: number | null
  readonly counts: readonly number[] | null
  readonly widths: readonly number[] | null
  readonly samples: readonly WidthSample[]
  readonly path: string | null
  readonly sourceSeq: readonly number[] | null
}

interface GeometryText {
  readonly position: Point
  readonly text: string
  readonly fontSize: number
  readonly fontFamily?: string
  readonly fontWeight?: string | number
  readonly rotate?: number
  readonly anchor?: 'start' | 'middle' | 'end'
}

export interface SkyLensComparisonRadarMark {
  readonly id: string
  readonly role: string
  readonly sourceSeq?: number
  readonly axisId?: AxisId
  readonly profileId?: string
  readonly path?: string
  readonly ellipse?: GeometryEllipse
  readonly label?: GeometryText
  readonly fill?: string
  readonly stroke?: GeometryStroke
  readonly opacity?: number
}

export interface SkyLensComparisonRadarGeometry {
  readonly inputKind: SkyLensComparisonRadarData['inputKind']
  readonly variant: SkyLensComparisonRadarVariant
  readonly status: 'ready' | 'unknown'
  readonly displayId: string | null
  readonly recordId: string | null
  readonly frame: Point
  readonly center: Point
  readonly viewBox: string
  readonly transform: Box | null
  readonly clipBox: Box | null
  readonly background: string
  readonly axes: readonly GeometryAxis[]
  readonly profiles: readonly GeometryProfile[]
  readonly scoreRing: Readonly<GeometryEllipse & { score: number | null; stroke: GeometryStroke }> | null
  readonly flows: readonly GeometryFlow[]
  readonly flowRecordCount: number | null
  readonly exclusiveIds: readonly string[] | null
  readonly missingProfileIds: readonly string[] | null
  readonly rawExclusiveRecordCount: number | null
  readonly visibleExclusiveProfileCount: number
  readonly marks: readonly SkyLensComparisonRadarMark[]
}

export interface SkyLensComparisonRadarRenderResult {
  readonly geometry: SkyLensComparisonRadarGeometry | null
  readonly error: string
}

export function defaultSkyLensComparisonRadarLayout(): SkyLensComparisonRadarLayout {
  return { frame: [240, 240], center: [120, 120] }
}

export function defaultSkyLensComparisonRadarStyle(): SkyLensComparisonRadarStyle {
  return {
    background: '#ffffff', axisStroke: { color: '#c5cad0', width: 1 },
    profileStrokeWidth: 2, exclusiveStroke: { color: '#666666', width: 1, opacity: .65 },
    scoreStroke: { color: '#4682b4', width: 1.4 },
    flowFill: '#8db4df', flowOpacity: .35, labelFill: '#434343', labelSize: 11, labelGap: 12,
  }
}

function check(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

function array(input: unknown, length?: number): input is readonly unknown[] {
  return Array.isArray(input) && (length === undefined || input.length === length)
}

function dictionary(input: unknown): input is Record<string, unknown> {
  return input !== null && typeof input === 'object' && !Array.isArray(input)
}

function identifier(id: unknown, message = '记录须有有效 ID。'): asserts id is string {
  check(typeof id === 'string' && id.trim(), message)
}

function finite(value: number, message: string): number {
  check(Number.isFinite(value), message)
  return value
}

function nonnegative(value: number, message: string): number {
  check(Number.isFinite(value) && value >= 0, message)
  return value
}

function positive(value: number, message: string): number {
  check(Number.isFinite(value) && value > 0, message)
  return value
}

function unit(value: number, message: string): number {
  check(Number.isFinite(value) && value >= 0 && value <= 1, message)
  return value
}

function point(input: Point, message = '雷达坐标须为两个有限数值。'): Point {
  check(array(input, 2) && Number.isFinite(input[0]) && Number.isFinite(input[1]), message)
  return [input[0], input[1]]
}

function polarPoint(center: Point, radius: number, angle: number): Point {
  const { x, y } = polar(center[0], center[1], radius, angle % 360)
  return point([x, y])
}

function frame(input: Point): Point {
  const size = point(input)
  size.forEach(n => positive(n, '雷达画框宽高须为有限正数。'))
  return size
}

function box(input: Box, message: string): Box {
  check(array(input, 4) && Number.isFinite(input[0]) && Number.isFinite(input[1])
    && Number.isFinite(input[2]) && Number.isFinite(input[3]), message)
  return [input[0], input[1], input[2], input[3]]
}

function paint(color: string, message = '雷达颜色须为十六进制颜色。'): string {
  check(typeof color === 'string' && /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(color), message)
  return color
}

function rgb(color: Rgb): string {
  check(array(color, 3) && Array.from(color).every(c => Number.isInteger(c) && c >= 0 && c <= 255),
    '原图 RGB 须含三个 0–255 整数。')
  return '#' + color.map(c => c.toString(16).padStart(2, '0')).join('')
}

function stroke(style: SkyLensComparisonRadarStroke): GeometryStroke {
  check(dictionary(style), '雷达描边须提供颜色和线宽。')
  return {
    color: paint(style.color), width: nonnegative(style.width, '雷达线宽须为有限非负值。'),
    opacity: unit(style.opacity ?? 1, '雷达线条透明度须在 0–1 之间。'),
    cap: 'butt', join: 'round', dashArray: [], dashOffset: 0,
  }
}

function sourceStroke(style: SkyLensComparisonRadarSourceStroke): GeometryStroke {
  const caps = ['butt', 'round', 'square'] as const
  const joins = ['miter', 'round', 'bevel'] as const
  const dash = typeof style.dashPatternPdfPoints === 'string' && /^\[\s*([^\]]*)\]\s*(\S+)\s*$/.exec(style.dashPatternPdfPoints)
  check(dash, '原图虚线须提供有效的 PDF 虚线表与偏移。')
  const dashArray = dash[1].trim() ? dash[1].trim().split(/\s+/).map(value => nonnegative(Number(value) * 2.5, '原图虚线长度无效。')) : []
  check(!dashArray.length || dashArray.some(value => value > 0), '原图虚线须包含正长度。')
  check(array(style.cap, 3) && Array.from(style.cap).every(value => Number.isInteger(value) && value >= 0 && value <= 2)
    && Number.isInteger(style.join) && style.join >= 0 && style.join <= 2, '原图线端与连接样式无效。')
  return {
    color: rgb(style.rgb), width: nonnegative(style.widthPx, '原图线宽无效。'),
    opacity: unit(style.opacity, '原图线条透明度无效。'),
    cap: caps[style.cap[0]], join: joins[style.join], dashArray,
    dashOffset: finite(-Number(dash[2]) * 2.5, '原图虚线偏移无效。'),
  }
}

function domain(input: Point, label: string): Point {
  const pair = point(input, label + '范围须为有限递增的最小值和最大值。')
  check(pair[1] > pair[0], label + '范围须为有限递增的最小值和最大值。')
  return pair
}

function fraction(value: number, [min, max]: Point, label: string): number {
  check(Number.isFinite(value) && value >= min && value <= max, label + '数值超出固定范围。')
  if (!Number.isFinite(max - min)) return (value / 2 - min / 2) / (max / 2 - min / 2)
  return (value - min) / (max - min)
}

function projection(scale: RadiusScale, label: string): (value: number) => number {
  const bounds = domain(scale.domain, label)
  const range = point(scale.range)
  range.forEach(n => nonnegative(n, label + '圆半径须为有限非负值。'))
  return value => {
    const weight = fraction(value, bounds, label)
    return nonnegative(range[0] + (range[1] - range[0]) * weight, label + '圆半径超出数值范围。')
  }
}

function axisValues(input: AxisValues): void {
  check(dictionary(input) && Object.keys(input).every(key => axisIds.includes(key as AxisId)), '雷达记录须按 I–VI 的轴 ID 声明数值。')
}

function valueAt(values: AxisValues, id: AxisId): number | null {
  if (!Object.hasOwn(values, id)) return null
  const value = values[id]
  check(value === null || Number.isFinite(value), id + '轴数值须有限或为 null。')
  return value as number | null
}

function segmentPath(points: readonly Point[], close = false): string {
  return 'M ' + points.map(p => p.join(' ')).join(' L ') + (close ? ' Z' : '')
}

function profilePath(vertices: readonly GeometryVertex[]): string | null {
  const positions = vertices.map(v => v.position)
  if (positions.every(p => p !== null)) return segmentPath(positions as Point[], true)
  const start = positions.findIndex(p => p === null)
  const parts: string[] = []
  let run: Point[] = []
  for (const next of [...positions.slice(start + 1), ...positions.slice(0, start + 1)]) {
    if (next) run.push(next)
    else {
      if (run.length > 1) parts.push(segmentPath(run))
      run = []
    }
  }
  return parts.length ? parts.join(' ') : null
}

function atWidth(center: Point, axis: GeometryAxis, distance: number, side: number): Point {
  const axial = polarPoint(center, distance, axis.angle)
  return polarPoint(axial, side, axis.angle + 90)
}

type PointCheck = (point: Point) => Point

function flowPath(center: Point, axis: GeometryAxis, samples: readonly WidthSample[], checked: PointCheck = p => p): string | null {
  if (!samples.some(sample => sample.leftPx < sample.rightPx)) return null
  const left = samples.map(sample => checked(atWidth(center, axis, sample.distancePx, sample.leftPx)))
  const right = samples.map(sample => checked(atWidth(center, axis, sample.distancePx, sample.rightPx))).reverse()
  return segmentPath([...left, ...right], true)
}

function labelPosition(center: Point, axis: GeometryAxis, gap: number): Point {
  return polarPoint(center, axis.length + gap, axis.angle)
}

type Payload = Pick<SkyLensComparisonRadarGeometry, 'axes' | 'profiles' | 'scoreRing' | 'flows' | 'flowRecordCount'
  | 'exclusiveIds' | 'missingProfileIds' | 'rawExclusiveRecordCount' | 'visibleExclusiveProfileCount' | 'marks' | 'status'>

interface RawAxis {
  readonly axis: GeometryAxis
  readonly bounds: Point
  readonly rankRadius: (value: number) => number
  readonly stroke: GeometryStroke
  readonly flow?: {
    readonly edges: readonly number[]
    readonly widthPerCount: number
    readonly fill: string
  }
}

function rawAxes(data: SkyLensComparisonRadarRecordData, center: Point): readonly RawAxis[] {
  const options = data.options
  const order = options.axisOrder ?? axisIds
  check(array(order, 6) && new Set(order).size === 6 && Array.from(order).every(id => axisIds.includes(id)), '轴序须恰好包含 I–VI 各一次。')
  const angles = options.axisAnglesDeg ?? [-90, -30, 30, 90, 150, 210]
  check(array(angles, 6) && Array.from(angles).every(Number.isFinite), '轴序各位置须提供一个有限角度。')
  check(new Set(angles.map(angle => ((angle % 360) + 360) % 360)).size === 6, '雷达轴角度须互异。')
  check(dictionary(options.axesById) && Object.keys(options.axesById).length === 6
    && axisIds.every(id => Object.hasOwn(options.axesById, id)), '各轴须按 I–VI 提供固定配置。')
  return order.map((id, i) => {
    const config = options.axesById[id]
    const bounds = domain(config.domain, id + '轴属性')
    const length = positive(config.length, id + '轴长度须为有限正数。')
    const label = config.label ?? 'Attr. ' + id
    check(typeof label === 'string', id + '轴标签须为文本。')
    const angle = angles[i]
    let flow: RawAxis['flow']
    if (config.flow) {
      const edges = config.flow.binEdges
      check(array(edges) && edges.length >= 2 && edges[0] === bounds[0] && edges.at(-1) === bounds[1]
        && Array.from(edges).every((edge, k) => Number.isFinite(edge) && (!k || edge > edges[k - 1])),
      id + '轴分箱须为覆盖属性域且严格递增的边界。')
      flow = { edges, widthPerCount: nonnegative(config.flow.widthPerCount, id + '轴频数宽度标定须为有限非负值。'),
        fill: paint(config.flow.fill ?? data.style.flowFill) }
    }
    return {
      axis: { id, angle, length, start: center, end: polarPoint(center, length, angle), label },
      bounds, rankRadius: projection(config.rankRadius, id + '轴排名'), stroke: stroke(config.stroke ?? data.style.axisStroke), flow,
    }
  })
}

function rawProfile(row: SkyLensComparisonRadarSample, axes: readonly RawAxis[], center: Point,
  role: GeometryProfile['role'], ranks: AxisValues | null): GeometryProfile {
  identifier(row.id)
  axisValues(row.attrsByAxis)
  if (ranks !== null) axisValues(ranks)
  const vertices = axes.map(({ axis, bounds, rankRadius }) => {
    const value = valueAt(row.attrsByAxis, axis.id)
    const rank = ranks === null ? null : valueAt(ranks, axis.id)
    const position = value === null ? null : polarPoint(center, axis.length * fraction(value, bounds, axis.id + '轴属性'), axis.angle)
    const radius = rank === null ? null : rankRadius(rank)
    return {
      axisId: axis.id, value, rank, position, rankRadius: radius,
      rankCircle: position !== null && radius !== null ? ellipseGeometry(position, [radius, radius]) : null,
    }
  })
  return { id: row.id, role, vertices, path: profilePath(vertices), sourceSeq: null }
}

function rawFlow(axisConfig: RawAxis, rows: readonly SkyLensComparisonRadarSample[] | null, center: Point): GeometryFlow {
  const { axis, bounds, flow } = axisConfig
  const empty = { axisId: axis.id, validSampleCount: null, counts: null, widths: null, samples: [], path: null, sourceSeq: null }
  if (!flow || rows === null) return empty
  const { edges, widthPerCount } = flow
  const counts = Array<number>(edges.length - 1).fill(0)
  let validSampleCount = 0
  for (const row of rows) {
    const value = valueAt(row.attrsByAxis, axis.id)
    if (value === null) continue
    fraction(value, bounds, axis.id + '轴样本')
    const firstGreater = edges.findIndex(edge => value < edge)
    const bin = firstGreater === -1 ? counts.length - 1 : firstGreater - 1
    counts[bin]++
    validSampleCount++
  }
  if (rows.length && !validSampleCount) return { ...empty, validSampleCount }
  const widths = counts.map(count => nonnegative(count * widthPerCount, axis.id + '轴频数宽度超出数值范围。'))
  const samples = widths.flatMap((width, i) => [edges[i], edges[i + 1]].map(edge => ({
    distancePx: axis.length * fraction(edge, bounds, axis.id + '轴分箱'),
    leftPx: -width / 2, rightPx: width / 2,
  })))
  return { ...empty, counts, widths, validSampleCount, samples, path: flowPath(center, axis, samples) }
}

function cohort(input: SkyLensComparisonRadarOptions['flowRecords']): readonly SkyLensComparisonRadarSample[] | null {
  if (input == null) return null
  check(array(input), '轴流样本须为记录数组或 null。')
  const seen = new Set<string>()
  for (const row of input) {
    identifier(row.id)
    check(!seen.has(row.id), '轴流样本 ID 须唯一。')
    axisValues(row.attrsByAxis)
    seen.add(row.id)
  }
  return input
}

function rawPayload(data: SkyLensComparisonRadarRecordData, center: Point): Payload {
  const { options, variant, style, record } = data
  check(dictionary(options), '雷达须提供固定记录标定。')
  const mappedAxes = rawAxes(data, center)
  const axes = mappedAxes.map(entry => entry.axis)
  const scoreRadius = projection(options.scoreRadius, '支配分数')
  const scoreStroke = stroke(style.scoreStroke)
  const exclusiveStroke = stroke(style.exclusiveStroke)
  const profileStrokeWidth = nonnegative(style.profileStrokeWidth, '雷达轮廓线宽须为有限非负值。')
  const labelSize = positive(style.labelSize, '雷达标签字号须为有限正数。')
  const labelGap = nonnegative(style.labelGap, '雷达标签间距须为有限非负值。')
  const labelFill = paint(style.labelFill)
  const flowOpacity = unit(style.flowOpacity, '雷达轴流透明度须在 0–1 之间。')
  const rows = cohort(options.flowRecords)
  if (rows) for (const row of rows) for (const entry of mappedAxes) {
    const value = valueAt(row.attrsByAxis, entry.axis.id)
    if (value !== null) fraction(value, entry.bounds, entry.axis.id + '轴样本')
  }
  const isExclusive = variant === 'exclusive-popup'
  const showFlows = variant !== 'radar'
  if (showFlows && rows !== null) {
    check(mappedAxes.every(entry => entry.flow), '实际轴流样本需要各轴的固定分箱和频数宽度标定。')
  }
  const alternatives = options.skylineProfiles ?? []
  check(array(alternatives), '比较对象须为记录数组。')
  const selected = record === null ? Array.from(alternatives) : [record, ...alternatives]
  check(dictionary(options.profileColorsById), '雷达轮廓须按对象 ID 提供颜色。')
  const selectedIds = new Set<string>()
  const scoreById = new Map<string, number | null>()
  const profiles: GeometryProfile[] = []
  const skylineMarks: SkyLensComparisonRadarMark[] = []
  const scoreRadii = new Map<string, number>()
  for (const row of selected) {
    identifier(row.id)
    check(!selectedIds.has(row.id), '比较对象 ID 须唯一。')
    selectedIds.add(row.id)
    check(dictionary(row.ranksByAxis), '雷达记录须按轴 ID 声明排名。')
    const profile = rawProfile(row, mappedAxes, center, 'skyline-profile', row.ranksByAxis)
    profiles.push(profile)
    check(Object.hasOwn(options.profileColorsById, row.id), '比较对象须按 ID 提供颜色。')
    const color = paint(options.profileColorsById[row.id])
    if (profile.path) skylineMarks.push({
      id: 'profile:' + row.id, role: profile.role, profileId: row.id, path: profile.path,
      stroke: stroke({ color, width: profileStrokeWidth }),
    })
    const score = row.score
    check(score === null || (Number.isSafeInteger(score) && score >= 0), '支配分数须为非负整数或 null。')
    scoreById.set(row.id, score)
    if (score !== null) scoreRadii.set(row.id, scoreRadius(score))
    if (!isExclusive) for (const vertex of profile.vertices) {
      if (vertex.rankCircle && vertex.rankCircle.radii[0] > 0) skylineMarks.push({
        id: 'rank:' + row.id + ':' + vertex.axisId, role: 'rank-marker',
        axisId: vertex.axisId, profileId: row.id, ellipse: vertex.rankCircle, fill: color,
      })
    }
  }
  const primaryRadius = record === null ? undefined : scoreRadii.get(record.id)
  const scoreRing = primaryRadius === undefined ? null : {
    ...ellipseGeometry(center, [primaryRadius, primaryRadius]), score: scoreById.get(record!.id) ?? null, stroke: scoreStroke,
  }
  const exclusiveMarks: SkyLensComparisonRadarMark[] = []
  let exclusiveIds: string[] | null = null
  let missingProfileIds: string[] | null = null
  if (isExclusive && options.exclusiveIds != null) {
    check(array(options.exclusiveIds), '独占记录 ID 须为数组或 null。')
    exclusiveIds = [...new Set(options.exclusiveIds)]
    missingProfileIds = []
    const byId = options.recordById ?? {}
    check(dictionary(byId), '独占轮廓记录须按实际 ID 提供。')
    for (const id of exclusiveIds) {
      identifier(id)
      check(!selectedIds.has(id), '独占记录 ID 不得用作比较对象 ID。')
      if (!Object.hasOwn(byId, id)) {
        missingProfileIds.push(id)
        continue
      }
      const row = byId[id]
      check(row?.id === id, '独占轮廓记录须与查找 ID 一致。')
      const profile = rawProfile(row, mappedAxes, center, 'exclusive-profile', null)
      profiles.push(profile)
      if (profile.path) exclusiveMarks.push({ id: 'exclusive:' + id, role: profile.role, profileId: id, path: profile.path, stroke: exclusiveStroke })
    }
  }

  const flows = showFlows ? mappedAxes.map(entry => rawFlow(entry, rows, center)) : []
  const marks: SkyLensComparisonRadarMark[] = []
  for (const [i, flow] of flows.entries()) if (flow.path) marks.push({
    id: 'flow:' + flow.axisId, role: 'flow', axisId: flow.axisId, path: flow.path,
    fill: mappedAxes[i].flow?.fill, opacity: flowOpacity,
  })
  for (const { axis, stroke } of mappedAxes) {
    marks.push({ id: 'axis:' + axis.id, role: 'axis', axisId: axis.id, path: segmentPath([axis.start, axis.end]), stroke })
    if (axis.label) marks.push({ id: 'label:' + axis.id, role: 'axis-label', axisId: axis.id, fill: labelFill,
      label: { position: labelPosition(center, axis, labelGap), text: axis.label, fontSize: labelSize, anchor: 'middle' } })
  }
  if (!isExclusive && scoreRing && scoreRing.radii[0] > 0) marks.push({
    id: 'score-ring', role: 'score-ring', ellipse: scoreRing, stroke: scoreRing.stroke,
  })
  marks.push(...exclusiveMarks, ...skylineMarks)
  const hasKnownSelection = [...scoreById.values()].some(score => score !== null)
    || profiles.some(profile => profile.role === 'skyline-profile' && profile.vertices.some(vertex => vertex.value !== null))
  return {
    axes, profiles, scoreRing, flows, flowRecordCount: rows?.length ?? null, exclusiveIds, missingProfileIds,
    rawExclusiveRecordCount: exclusiveIds?.length ?? null, visibleExclusiveProfileCount: exclusiveMarks.length, marks,
    status: hasKnownSelection ? 'ready' : 'unknown',
  }
}


function sourceSeq(value: number): number {
  check(Number.isSafeInteger(value) && value >= 0, '原图笔画顺序须为非负整数。')
  return value
}

function sourceSequences(values: readonly number[]): readonly number[] {
  check(array(values) && values.length > 0, '原图笔画须有关联顺序。')
  const seq = Array.from(values, sourceSeq)
  check(new Set(seq).size === seq.length && seq.every((value, i) => !i || seq[i - 1] < value), '原图笔画顺序须唯一且递增。')
  return seq
}

function ellipse(input: SourceEllipse, checked: PointCheck): GeometryEllipse {
  const radii = point(input.radiiPx)
  radii.forEach(radius => positive(radius, '原图椭圆半径须为有限正数。'))
  const center = point(input.centerPx)
  const geometry = ellipseGeometry(center, radii)
  checked([center[0] - radii[0], center[1] - radii[1]])
  checked([center[0] + radii[0], center[1] + radii[1]])
  return geometry
}

function ellipseGeometry(center: Point, radii: Point): GeometryEllipse {
  check(center.every((coordinate, i) => Number.isFinite(coordinate + radii[i])
    && Number.isFinite(coordinate - radii[i])), '雷达椭圆边界超出数值范围。')
  return { center, radii }
}

function opacity(layers: readonly SourceComposite[]): number {
  check(array(layers), '原图合成层须为数组。')
  return Array.from(layers).reduce((result, layer) => {
    check(layer.mode === 'Normal', '原图合成需要 Normal 混合模式。')
    if (layer.pdfBox !== undefined) box(layer.pdfBox, '原图合成层框无效。')
    return result * unit(layer.opacity, '原图合成透明度须在 0–1 之间。')
  }, 1)
}

function sourceProfile(id: string, role: GeometryProfile['role'], vertices: readonly SourceVertex[],
  seq: readonly number[], ink: GeometryStroke, axes: readonly GeometryAxis[], marks: SkyLensComparisonRadarMark[],
  checked: PointCheck, layers: readonly SourceComposite[] = []): GeometryProfile {
  identifier(id, '原图轮廓须有展示 ID。')
  check(array(vertices, 6), '原图轮廓须提供六个独立位置。')
  const geometry = Array.from(vertices, ({ positionPx, rankCircle }, i) => {
    const axisId = axes[i].id
    const position = checked(point(positionPx))
    const rankGeometry = rankCircle === undefined ? null : ellipse(rankCircle, checked)
    if (rankGeometry && rankCircle) {
      marks.push({ id: 'rank:' + id + ':' + axisId, role: 'rank-marker', sourceSeq: sourceSeq(rankCircle.sourceSeq),
        axisId, profileId: id, ellipse: rankGeometry, fill: ink.color, opacity: ink.opacity })
    }
    return { axisId, value: null, rank: null, position, rankRadius: null, rankCircle: rankGeometry }
  })
  const path = profilePath(geometry)
  if (path) marks.push({ id: 'profile:' + id, role, profileId: id, sourceSeq: seq[0], path, stroke: ink, opacity: opacity(layers) })
  return { id, role, vertices: geometry, path, sourceSeq: seq }
}

function sourceFlow(input: SourceFlow, axis: GeometryAxis, center: Point, marks: SkyLensComparisonRadarMark[], checked: PointCheck): GeometryFlow {
  const seq = sourceSequences(input.sourceSeq)
  check(array(input.groupCompositeLayers, seq.length), '原图轴流须保留合成层。')
  const opacities = Array.from(input.groupCompositeLayers, opacity)
  check(opacities.every(value => value === opacities[0]), '同轴原图横切宽度需要相同的合成透明度。')
  check(array(input.signedWidthSamplesPx, 65), '每个原图轴流须保留 65 处横切显示读数。')
  let previous = -1
  const samples = Array.from(input.signedWidthSamplesPx, ({ distancePx, leftPx, rightPx }) => {
    check(Number.isFinite(distancePx) && distancePx > previous && distancePx <= axis.length && distancePx >= 0
      && Number.isFinite(leftPx) && leftPx <= 0 && Number.isFinite(rightPx) && rightPx >= 0, '原图轴流的距离或有符号横切宽度无效。')
    previous = distancePx
    return { distancePx, leftPx, rightPx }
  })
  check(samples[0].distancePx === 0 && samples.at(-1)?.distancePx === axis.length, '原图轴流横切须覆盖轴的起点和末端。')
  const path = flowPath(center, axis, samples, checked)
  const fill = rgb(input.fillRgb)
  const outline = input.outline === null ? undefined : sourceStroke(input.outline)
  if (path) marks.push({ id: 'flow:' + axis.id, role: 'flow', axisId: axis.id, sourceSeq: seq[0],
    path, fill, stroke: outline, opacity: opacities[0] })
  return { axisId: axis.id, validSampleCount: null, counts: null, widths: null, samples, path, sourceSeq: seq }
}

function ellipsePoint(center: Point, [rx, ry]: Point, angle: number): Point {
  const unitPoint = polar(0, 0, 1, angle % 360)
  return point([center[0] + rx * unitPoint.x, center[1] + ry * unitPoint.y])
}

function contextArc(mark: Extract<SkyLensComparisonRadarContextMark, { kind: 'arc' }>, checked: PointCheck): string | null {
  const { center, radii } = ellipse({ centerPx: mark.centerPx, radiiPx: mark.radiiPx, sourceSeq: mark.sourceSeq }, checked)
  const start = finite(mark.startAngleDeg, '原图上下文圆弧起角无效。') % 360
  const sweep = finite(mark.signedSweepDeg, '原图上下文圆弧跨度无效。')
  check(Math.abs(sweep) <= 360, '原图上下文圆弧跨度须在整圆范围内。')
  if (!sweep) return null
  const segments = Math.ceil(Math.abs(sweep) / 180)
  const path = [segmentPath([ellipsePoint(center, radii, start)])]
  for (let i = 1; i <= segments; i++) {
    const end = ellipsePoint(center, radii, start + sweep * i / segments)
    path.push('A ' + radii.join(' ') + ' 0 0 ' + (sweep > 0 ? 1 : 0) + ' ' + end.join(' '))
  }
  if (mark.closeToCenter === true && Math.abs(sweep) < 360) path.push('L ' + center.join(' ') + ' Z')
  else if (Math.abs(sweep) === 360) path.push('Z')
  return path.join(' ')
}

function contextMark(mark: SkyLensComparisonRadarContextMark, checked: PointCheck): SkyLensComparisonRadarMark | null {
  identifier(mark.id, '原图上下文须有展示 ID。')
  identifier(mark.role, '原图上下文须有图层角色。')
  const identity = { id: 'context:' + mark.id, role: mark.role, sourceSeq: sourceSeq(mark.sourceSeq) }
  if (mark.kind === 'text') {
    check(typeof mark.text === 'string' && mark.text.length, '原图上下文文字无效。')
    check(mark.fontFamily === undefined || typeof mark.fontFamily === 'string', '原图字体名称无效。')
    check(mark.fontWeight === undefined || typeof mark.fontWeight === 'string' || Number.isFinite(mark.fontWeight), '原图字重无效。')
    check(mark.textAnchor === undefined || ['start', 'middle', 'end'].includes(mark.textAnchor), '原图文字锚点无效。')
    return {
      ...identity, fill: rgb(mark.fillRgb), label: {
        position: checked(point(mark.positionPx)), text: mark.text, fontSize: positive(mark.fontSizePx, '原图字号无效。'),
        fontFamily: mark.fontFamily, fontWeight: mark.fontWeight,
        rotate: mark.rotateDeg === undefined ? undefined : finite(mark.rotateDeg, '原图文字旋转角无效。'),
        anchor: mark.textAnchor,
      },
    }
  }
  let path: string | null
  if (mark.kind === 'arc') path = contextArc(mark, checked)
  else {
    const { kind, points } = mark
    check(['line', 'polyline', 'polygon'].includes(kind) && array(points)
      && (kind === 'line' ? points.length === 2 : points.length >= (kind === 'polygon' ? 3 : 2)), '原图上下文折线点数无效。')
    path = segmentPath(Array.from(points, p => checked(point(p))), kind === 'polygon')
  }
  const fill = mark.fillRgb == null ? undefined : rgb(mark.fillRgb)
  const stroke = mark.stroke == null ? undefined : sourceStroke(mark.stroke)
  check(fill || stroke, '原图上下文须提供可用填色或描边。')
  return path ? { ...identity, path, fill, stroke } : null
}

function sourcePayload(data: SkyLensComparisonRadarSourceData, center: Point, checked: PointCheck): Payload {
  const { sourceDisplay: display, variant } = data
  const {
    axesClockwiseFromTop, attributesClockwiseFromTop, attributeLabelsClockwiseFromTop,
    scoreRing: ring, profileStroke, profileSourceSeq, distributionDisplayProxy, context = [],
  } = display
  check([display.rawAttributeValues, display.rawRelativeRankings, display.rawDominatingScore,
    display.rawDistributionSamples, display.rawExclusiveRecordCount].every(v => v == null), '原图显示读数需要保留未知的原统计。')
  const marks: SkyLensComparisonRadarMark[] = []
  check(array(axesClockwiseFromTop, 6), '原图雷达须保留六个独立轴。')
  check(attributeLabelsClockwiseFromTop === undefined || array(attributeLabelsClockwiseFromTop, 6), '原图轴标签须对应六轴。')
  const axes = Array.from(axesClockwiseFromTop, (sourceAxis, i) => {
    const id = axisIds[i]
    const label = attributeLabelsClockwiseFromTop?.[i] ?? 'Attr. ' + id
    check(typeof label === 'string', '原图轴标签须为文本。')
    const start = checked(point(sourceAxis.startPx))
    const end = checked(point(sourceAxis.endPx))
    marks.push({ id: 'axis:' + id, role: 'axis', axisId: id, sourceSeq: sourceSeq(sourceAxis.sourceSeq),
      path: segmentPath([start, end]), stroke: sourceStroke(sourceAxis.stroke) })
    return { id, angle: finite(sourceAxis.angleDeg, '原图轴角度无效。'),
      length: positive(sourceAxis.lengthPx, '原图轴长度无效。'), start, end, label }
  })

  let profiles: GeometryProfile[]
  let scoreRing: SkyLensComparisonRadarGeometry['scoreRing'] = null
  if (variant === 'exclusive-popup') {
    const { skylineProfiles, visibleExclusiveProfiles } = display
    check(ring === undefined && attributesClockwiseFromTop === undefined && !profileStroke,
      '原图独占弹窗需要独立的比较及灰色轮廓。')
    check(array(skylineProfiles) && skylineProfiles.length > 0 && array(visibleExclusiveProfiles), '原图独占弹窗须提供比较对象和可见灰线。')
    const observedProfile = (profile: SourceProfile, isExclusive: boolean) => {
      check(profile.rawAttributes === null, '原图轮廓的原属性值未知。')
      const seq = sourceSequences(profile.sourceSeq)
      check(isExclusive ? profile.point === null : Boolean(profile.point), '原图轮廓的身份无效。')
      check(Array.from(profile.verticesClockwiseFromTop).every(vertex => vertex.rankCircle === undefined), '原图独占弹窗没有排名圆。')
      return sourceProfile(isExclusive ? 'visible-' + seq[0] : profile.point!,
        isExclusive ? 'exclusive-profile' : 'skyline-profile',
        profile.verticesClockwiseFromTop, seq, sourceStroke(profile.stroke), axes, marks, checked, profile.groupCompositeLayers)
    }
    profiles = Array.from(skylineProfiles, profile => observedProfile(profile, false))
    const grayProfiles = Array.from(visibleExclusiveProfiles, profile => observedProfile(profile, true))
    grayProfiles.sort((a, b) => a.sourceSeq![0] - b.sourceSeq![0])
    profiles.push(...grayProfiles)
  } else {
    check(attributesClockwiseFromTop && profileStroke && profileSourceSeq && ring, '原图雷达须提供属性位置、轮廓及蓝环。')
    check(Array.from(attributesClockwiseFromTop).every(vertex => vertex.rankCircle !== undefined), '原图雷达各轴须提供独立的排名圆。')
    profiles = [sourceProfile(display.id, 'skyline-profile', attributesClockwiseFromTop,
      sourceSequences(profileSourceSeq), sourceStroke(profileStroke), axes, marks, checked)]
    scoreRing = { ...ellipse(ring, checked), score: null, stroke: sourceStroke(ring.stroke) }
    marks.push({ id: 'score-ring', role: 'score-ring', sourceSeq: sourceSeq(ring.sourceSeq),
      ellipse: scoreRing, stroke: scoreRing.stroke })
  }

  let flows: GeometryFlow[] = []
  if (variant !== 'radar') {
    check(array(distributionDisplayProxy, 6), '原图弹窗须提供六轴流的显示宽度。')
    flows = Array.from(distributionDisplayProxy, (entry, i) => sourceFlow(entry, axes[i], center, marks, checked))
  } else check(distributionDisplayProxy === undefined, '普通雷达没有原图弹窗轴流。')
  check(array(context), '原图上下文须为标记数组。')
  for (const item of context) {
    const mark = contextMark(item, checked)
    if (mark) marks.push(mark)
  }
  check(new Set(marks.map(mark => mark.id)).size === marks.length, '原图展示标记 ID 须唯一。')
  marks.sort((a, b) => a.sourceSeq! - b.sourceSeq!)
  return {
    axes, profiles, scoreRing, flows, flowRecordCount: null, exclusiveIds: null, missingProfileIds: null,
    rawExclusiveRecordCount: null, visibleExclusiveProfileCount: profiles.filter(profile => profile.role === 'exclusive-profile').length,
    marks, status: 'ready',
  }
}

function immutable<T>(value: T): T {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) immutable(child)
    Object.freeze(value)
  }
  return value
}

function sourceViewport(viewport: SkyLensComparisonRadarSourceViewport | null | undefined, scene: Point) {
  if (viewport == null) return { outputFrame: scene, transform: null, clipBox: null }
  const outputFrame = frame(viewport.frame)
  const transform = box(viewport.transform, '原图变换须为有限的正缩放和平移。')
  const [sx, sy, tx, ty] = transform
  check(sx > 0 && sy > 0 && Number.isFinite(scene[0] * sx + tx) && Number.isFinite(scene[1] * sy + ty),
    '原图变换须为有限的正缩放和平移。')
  check(viewport.clipToFrame === undefined || viewport.clipToFrame === true, '原图输出须裁切到固定审核框。')
  const clipBox = viewport.clipBox === undefined ? null : box(viewport.clipBox, '原图裁切框须为四个有限坐标。')
  if (clipBox) check(clipBox[2] > clipBox[0] && clipBox[3] > clipBox[1]
    && Number.isFinite(clipBox[2] - clipBox[0]) && Number.isFinite(clipBox[3] - clipBox[1]), '原图裁切框宽高须为有限正数。')
  return { outputFrame, transform, clipBox }
}

function sourceCoordinates(transform: Box | null): PointCheck {
  if (transform === null) return p => p
  const [sx, sy, tx, ty] = transform
  return p => {
    check(Number.isFinite(p[0] * sx + tx) && Number.isFinite(p[1] * sy + ty), '原图几何超出有限显示坐标。')
    return p
  }
}

function checkSourceLengths(marks: readonly SkyLensComparisonRadarMark[], transform: Box | null): void {
  if (transform === null) return
  const scale = Math.max(transform[0], transform[1])
  for (const { stroke, label } of marks) {
    const lengths = stroke ? [stroke.width, stroke.dashOffset, ...stroke.dashArray] : []
    if (label) lengths.push(label.fontSize)
    check(lengths.every(n => Number.isFinite(n * scale)), '原图笔画或字号超出有限显示坐标。')
  }
}

export function skylensComparisonRadarGeometry(data: SkyLensComparisonRadarData): SkyLensComparisonRadarGeometry {
  check(data && ['radar', 'encoding-popup', 'exclusive-popup'].includes(data.variant), 'SkyLens 雷达视图类型无效。')
  check(dictionary(data.layout) && dictionary(data.style), '雷达须提供布局及样式。')
  const scene = frame(data.layout.frame)
  const layoutCenter = point(data.layout.center)
  const background = paint(data.style.background)
  const { inputKind, variant } = data
  if (inputKind === 'record') {
    check(data.sourceDisplay == null && data.sourceViewport == null, '真实记录需要独立于原图展示参数。')
    check(data.record === null || dictionary(data.record), '雷达须提供实际记录或 null。')
    return immutable({
      inputKind, variant, frame: scene, center: layoutCenter, displayId: null, recordId: data.record?.id ?? null,
      viewBox: '0 0 ' + scene.join(' '), transform: null, clipBox: null, background, ...rawPayload(data, layoutCenter),
    })
  }
  check(inputKind === 'display-proxy', 'SkyLens 雷达输入类型无效。')
  check(data.record === null && data.options == null, '原图展示读数需要独立于真实记录。')
  check(dictionary(data.sourceDisplay), '雷达须提供原图显示观测。')
  const displayId = data.sourceDisplay.id
  identifier(displayId, '原图雷达须有展示 ID。')
  const { outputFrame, transform, clipBox } = sourceViewport(data.sourceViewport, scene)
  const checked = sourceCoordinates(transform)
  const center = checked(point(data.sourceDisplay.centerPx))
  if (clipBox) {
    checked([clipBox[0], clipBox[1]])
    checked([clipBox[2], clipBox[3]])
  }
  const payload = sourcePayload(data, center, checked)
  checkSourceLengths(payload.marks, transform)
  return immutable({
    inputKind, variant, frame: outputFrame, center, displayId, recordId: null, viewBox: '0 0 ' + outputFrame.join(' '),
    transform, clipBox, background, ...payload,
  })
}

function copySample(row: SkyLensComparisonRadarSample): SkyLensComparisonRadarSample {
  identifier(row.id)
  axisValues(row.attrsByAxis)
  return { id: row.id, attrsByAxis: { ...row.attrsByAxis } }
}

function copyRecord(row: SkyLensComparisonRadarRecord): SkyLensComparisonRadarRecord {
  axisValues(row.ranksByAxis)
  return { ...copySample(row), ranksByAxis: { ...row.ranksByAxis }, score: row.score }
}

function copyScale(scale: RadiusScale): RadiusScale {
  return { domain: [...scale.domain], range: [...scale.range] }
}

export function skylensComparisonRadarWithRecord(template: SkyLensComparisonRadarData,
  record: SkyLensComparisonRadarRecord | null, options: SkyLensComparisonRadarOptions,
  layout = defaultSkyLensComparisonRadarLayout(), variant = template.variant): SkyLensComparisonRadarRecordData {
  const axesById = Object.fromEntries(Object.entries(options.axesById).map(([id, entry]) => [id, {
    domain: [...entry.domain], length: entry.length, rankRadius: copyScale(entry.rankRadius), label: entry.label,
    stroke: entry.stroke && { color: entry.stroke.color, width: entry.stroke.width, opacity: entry.stroke.opacity },
    flow: entry.flow && { binEdges: [...entry.flow.binEdges], widthPerCount: entry.flow.widthPerCount, fill: entry.flow.fill },
  }])) as unknown as SkyLensComparisonRadarOptions['axesById']
  return {
    inputKind: 'record', variant, record: record === null ? null : copyRecord(record),
    options: {
      axesById, axisOrder: options.axisOrder && [...options.axisOrder], axisAnglesDeg: options.axisAnglesDeg && [...options.axisAnglesDeg],
      scoreRadius: copyScale(options.scoreRadius), profileColorsById: { ...options.profileColorsById },
      flowRecords: options.flowRecords?.map(copySample) ?? options.flowRecords,
      skylineProfiles: options.skylineProfiles?.map(copyRecord),
      exclusiveIds: options.exclusiveIds && [...options.exclusiveIds],
      recordById: options.recordById && Object.fromEntries(Object.entries(options.recordById).map(([id, row]) => [id, copySample(row)])),
    },
    layout: { frame: [...layout.frame], center: [...layout.center] }, style: defaultSkyLensComparisonRadarStyle(),
  }
}

export function resolveSkyLensComparisonRadarGlyph(data: SkyLensComparisonRadarData,
  previous?: SkyLensComparisonRadarRenderResult): SkyLensComparisonRadarRenderResult {
  try {
    return { geometry: skylensComparisonRadarGeometry(data), error: '' }
  } catch (error) {
    return { geometry: previous?.geometry ?? null, error: error instanceof Error ? error.message : String(error) }
  }
}
