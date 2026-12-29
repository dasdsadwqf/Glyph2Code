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

function identifier(id: unknown, message = 'Record requires a valid ID.'): asserts id is string {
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

function point(input: Point, message = 'Radar coordinates require two finite values.'): Point {
  check(array(input, 2) && Number.isFinite(input[0]) && Number.isFinite(input[1]), message)
  return [input[0], input[1]]
}

function polarPoint(center: Point, radius: number, angle: number): Point {
  const { x, y } = polar(center[0], center[1], radius, angle % 360)
  return point([x, y])
}

function frame(input: Point): Point {
  const size = point(input)
  size.forEach(n => positive(n, 'Radar frame dimensions must be finite and positive.'))
  return size
}

function box(input: Box, message: string): Box {
  check(array(input, 4) && Number.isFinite(input[0]) && Number.isFinite(input[1])
    && Number.isFinite(input[2]) && Number.isFinite(input[3]), message)
  return [input[0], input[1], input[2], input[3]]
}

function paint(color: string, message = 'Radar colors must be hexadecimal.'): string {
  check(typeof color === 'string' && /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i.test(color), message)
  return color
}

function rgb(color: Rgb): string {
  check(array(color, 3) && Array.from(color).every(c => Number.isInteger(c) && c >= 0 && c <= 255),
    'Source RGB requires three integers in 0–255.')
  return '#' + color.map(c => c.toString(16).padStart(2, '0')).join('')
}

function stroke(style: SkyLensComparisonRadarStroke): GeometryStroke {
  check(dictionary(style), 'Specify radar stroke color and width.')
  return {
    color: paint(style.color), width: nonnegative(style.width, 'Radar stroke width must be finite and nonnegative.'),
    opacity: unit(style.opacity ?? 1, 'Radar stroke opacity must be in 0–1.'),
    cap: 'butt', join: 'round', dashArray: [], dashOffset: 0,
  }
}

function sourceStroke(style: SkyLensComparisonRadarSourceStroke): GeometryStroke {
  const caps = ['butt', 'round', 'square'] as const
  const joins = ['miter', 'round', 'bevel'] as const
  const dash = typeof style.dashPatternPdfPoints === 'string' && /^\[\s*([^\]]*)\]\s*(\S+)\s*$/.exec(style.dashPatternPdfPoints)
  check(dash, 'Supply a valid PDF dash array and offset.')
  const dashArray = dash[1].trim() ? dash[1].trim().split(/\s+/).map(value => nonnegative(Number(value) * 2.5, 'Invalid source dash length.')) : []
  check(!dashArray.length || dashArray.some(value => value > 0), 'Source dash pattern needs a positive length.')
  check(array(style.cap, 3) && Array.from(style.cap).every(value => Number.isInteger(value) && value >= 0 && value <= 2)
    && Number.isInteger(style.join) && style.join >= 0 && style.join <= 2, 'Invalid source line cap or join.')
  return {
    color: rgb(style.rgb), width: nonnegative(style.widthPx, 'Invalid source stroke width.'),
    opacity: unit(style.opacity, 'Invalid source line opacity.'),
    cap: caps[style.cap[0]], join: joins[style.join], dashArray,
    dashOffset: finite(-Number(dash[2]) * 2.5, 'Invalid source dash offset.'),
  }
}

function domain(input: Point, label: string): Point {
  const pair = point(input, label + 'Range requires finite, increasing minimum and maximum values.')
  check(pair[1] > pair[0], label + 'Range requires finite, increasing minimum and maximum values.')
  return pair
}

function fraction(value: number, [min, max]: Point, label: string): number {
  check(Number.isFinite(value) && value >= min && value <= max, label + 'Value outside fixed range.')
  if (!Number.isFinite(max - min)) return (value / 2 - min / 2) / (max / 2 - min / 2)
  return (value - min) / (max - min)
}

function projection(scale: RadiusScale, label: string): (value: number) => number {
  const bounds = domain(scale.domain, label)
  const range = point(scale.range)
  range.forEach(n => nonnegative(n, label + 'Radius must be finite and nonnegative.'))
  return value => {
    const weight = fraction(value, bounds, label)
    return nonnegative(range[0] + (range[1] - range[0]) * weight, label + 'Radius exceeds numeric range.')
  }
}

function axisValues(input: AxisValues): void {
  check(dictionary(input) && Object.keys(input).every(key => axisIds.includes(key as AxisId)), 'Specify radar values by axis IDs I–VI.')
}

function valueAt(values: AxisValues, id: AxisId): number | null {
  if (!Object.hasOwn(values, id)) return null
  const value = values[id]
  check(value === null || Number.isFinite(value), id + 'Axis values must be finite or null.')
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
  check(array(order, 6) && new Set(order).size === 6 && Array.from(order).every(id => axisIds.includes(id)), 'Axis order must include I–VI exactly once each.')
  const angles = options.axisAnglesDeg ?? [-90, -30, 30, 90, 150, 210]
  check(array(angles, 6) && Array.from(angles).every(Number.isFinite), 'Provide a finite angle for each axis position.')
  check(new Set(angles.map(angle => ((angle % 360) + 360) % 360)).size === 6, 'Radar axis angles must be distinct.')
  check(dictionary(options.axesById) && Object.keys(options.axesById).length === 6
    && axisIds.every(id => Object.hasOwn(options.axesById, id)), 'Provide fixed axis configurations in I–VI order.')
  return order.map((id, i) => {
    const config = options.axesById[id]
    const bounds = domain(config.domain, id + 'Axis attributes')
    const length = positive(config.length, id + 'Axis length must be finite and positive.')
    const label = config.label ?? 'Attr. ' + id
    check(typeof label === 'string', id + 'Axis labels must be text.')
    const angle = angles[i]
    let flow: RawAxis['flow']
    if (config.flow) {
      const edges = config.flow.binEdges
      check(array(edges) && edges.length >= 2 && edges[0] === bounds[0] && edges.at(-1) === bounds[1]
        && Array.from(edges).every((edge, k) => Number.isFinite(edge) && (!k || edge > edges[k - 1])),
      id + 'Axis bin boundaries must increase strictly and cover the attribute domain.')
      flow = { edges, widthPerCount: nonnegative(config.flow.widthPerCount, id + 'Axis frequency width calibration must be finite and nonnegative.'),
        fill: paint(config.flow.fill ?? data.style.flowFill) }
    }
    return {
      axis: { id, angle, length, start: center, end: polarPoint(center, length, angle), label },
      bounds, rankRadius: projection(config.rankRadius, id + 'Axis ranking'), stroke: stroke(config.stroke ?? data.style.axisStroke), flow,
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
    const position = value === null ? null : polarPoint(center, axis.length * fraction(value, bounds, axis.id + 'Axis attributes'), axis.angle)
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
    fraction(value, bounds, axis.id + 'Axis samples')
    const firstGreater = edges.findIndex(edge => value < edge)
    const bin = firstGreater === -1 ? counts.length - 1 : firstGreater - 1
    counts[bin]++
    validSampleCount++
  }
  if (rows.length && !validSampleCount) return { ...empty, validSampleCount }
  const widths = counts.map(count => nonnegative(count * widthPerCount, axis.id + 'Axis frequency width exceeds numeric range.'))
  const samples = widths.flatMap((width, i) => [edges[i], edges[i + 1]].map(edge => ({
    distancePx: axis.length * fraction(edge, bounds, axis.id + 'Axis bins'),
    leftPx: -width / 2, rightPx: width / 2,
  })))
  return { ...empty, counts, widths, validSampleCount, samples, path: flowPath(center, axis, samples) }
}

function cohort(input: SkyLensComparisonRadarOptions['flowRecords']): readonly SkyLensComparisonRadarSample[] | null {
  if (input == null) return null
  check(array(input), 'Axis flow samples must form an array of records or be null.')
  const seen = new Set<string>()
  for (const row of input) {
    identifier(row.id)
    check(!seen.has(row.id), 'Axis flow sample IDs must be unique.')
    axisValues(row.attrsByAxis)
    seen.add(row.id)
  }
  return input
}

function rawPayload(data: SkyLensComparisonRadarRecordData, center: Point): Payload {
  const { options, variant, style, record } = data
  check(dictionary(options), 'Specify fixed record calibration for the radar chart.')
  const mappedAxes = rawAxes(data, center)
  const axes = mappedAxes.map(entry => entry.axis)
  const scoreRadius = projection(options.scoreRadius, 'Dominance score')
  const scoreStroke = stroke(style.scoreStroke)
  const exclusiveStroke = stroke(style.exclusiveStroke)
  const profileStrokeWidth = nonnegative(style.profileStrokeWidth, 'Radar outline width must be finite and nonnegative.')
  const labelSize = positive(style.labelSize, 'Radar label font size must be finite and positive.')
  const labelGap = nonnegative(style.labelGap, 'Radar label spacing must be finite and nonnegative.')
  const labelFill = paint(style.labelFill)
  const flowOpacity = unit(style.flowOpacity, 'Radar axis flow opacity must be in 0–1.')
  const rows = cohort(options.flowRecords)
  if (rows) for (const row of rows) for (const entry of mappedAxes) {
    const value = valueAt(row.attrsByAxis, entry.axis.id)
    if (value !== null) fraction(value, entry.bounds, entry.axis.id + 'Axis samples')
  }
  const isExclusive = variant === 'exclusive-popup'
  const showFlows = variant !== 'radar'
  if (showFlows && rows !== null) {
    check(mappedAxes.every(entry => entry.flow), 'Actual axis flow requires fixed bins and frequency width calibration per axis.')
  }
  const alternatives = options.skylineProfiles ?? []
  check(array(alternatives), 'Comparison items must form an array of records.')
  const selected = record === null ? Array.from(alternatives) : [record, ...alternatives]
  check(dictionary(options.profileColorsById), 'Specify radar outline colors by object ID.')
  const selectedIds = new Set<string>()
  const scoreById = new Map<string, number | null>()
  const profiles: GeometryProfile[] = []
  const skylineMarks: SkyLensComparisonRadarMark[] = []
  const scoreRadii = new Map<string, number>()
  for (const row of selected) {
    identifier(row.id)
    check(!selectedIds.has(row.id), 'Comparison IDs must be unique.')
    selectedIds.add(row.id)
    check(dictionary(row.ranksByAxis), 'Specify radar ranks by axis ID.')
    const profile = rawProfile(row, mappedAxes, center, 'skyline-profile', row.ranksByAxis)
    profiles.push(profile)
    check(Object.hasOwn(options.profileColorsById, row.id), 'Specify a color by ID for each comparison item.')
    const color = paint(options.profileColorsById[row.id])
    if (profile.path) skylineMarks.push({
      id: 'profile:' + row.id, role: profile.role, profileId: row.id, path: profile.path,
      stroke: stroke({ color, width: profileStrokeWidth }),
    })
    const score = row.score
    check(score === null || (Number.isSafeInteger(score) && score >= 0), 'Dominance score must be a nonnegative integer or null.')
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
    check(array(options.exclusiveIds), 'Exclusive record IDs must form an array or be null.')
    exclusiveIds = [...new Set(options.exclusiveIds)]
    missingProfileIds = []
    const byId = options.recordById ?? {}
    check(dictionary(byId), 'Supply exclusive profile records by actual ID.')
    for (const id of exclusiveIds) {
      identifier(id)
      check(!selectedIds.has(id), 'Exclusive record IDs cannot serve as comparison IDs.')
      if (!Object.hasOwn(byId, id)) {
        missingProfileIds.push(id)
        continue
      }
      const row = byId[id]
      check(row?.id === id, 'Exclusive profile records must match the lookup ID.')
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
  check(Number.isSafeInteger(value) && value >= 0, 'Stroke order must be a nonnegative integer.')
  return value
}

function sourceSequences(values: readonly number[]): readonly number[] {
  check(array(values) && values.length > 0, 'Specify the associated order for each source stroke.')
  const seq = Array.from(values, sourceSeq)
  check(new Set(seq).size === seq.length && seq.every((value, i) => !i || seq[i - 1] < value), 'Source stroke order must be unique and increasing.')
  return seq
}

function ellipse(input: SourceEllipse, checked: PointCheck): GeometryEllipse {
  const radii = point(input.radiiPx)
  radii.forEach(radius => positive(radius, 'Source ellipse radii must be finite and positive.'))
  const center = point(input.centerPx)
  const geometry = ellipseGeometry(center, radii)
  checked([center[0] - radii[0], center[1] - radii[1]])
  checked([center[0] + radii[0], center[1] + radii[1]])
  return geometry
}

function ellipseGeometry(center: Point, radii: Point): GeometryEllipse {
  check(center.every((coordinate, i) => Number.isFinite(coordinate + radii[i])
    && Number.isFinite(coordinate - radii[i])), 'Radar ellipse bounds exceed numeric range.')
  return { center, radii }
}

function opacity(layers: readonly SourceComposite[]): number {
  check(array(layers), 'Source composite layers must be an array.')
  return Array.from(layers).reduce((result, layer) => {
    check(layer.mode === 'Normal', 'Source composition requires Normal blending.')
    if (layer.pdfBox !== undefined) box(layer.pdfBox, 'Invalid source composite layer frame.')
    return result * unit(layer.opacity, 'Source composite opacity must lie in 0–1.')
  }, 1)
}

function sourceProfile(id: string, role: GeometryProfile['role'], vertices: readonly SourceVertex[],
  seq: readonly number[], ink: GeometryStroke, axes: readonly GeometryAxis[], marks: SkyLensComparisonRadarMark[],
  checked: PointCheck, layers: readonly SourceComposite[] = []): GeometryProfile {
  identifier(id, 'Source outline requires a display ID.')
  check(array(vertices, 6), 'Source outline requires six independent positions.')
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
  check(array(input.groupCompositeLayers, seq.length), 'Keep the source axis flow composite layer.')
  const opacities = Array.from(input.groupCompositeLayers, opacity)
  check(opacities.every(value => value === opacities[0]), 'Cross sections on the same source axis require matching composite opacity.')
  check(array(input.signedWidthSamplesPx, 65), 'Each source axis flow must retain 65 cross-sectional display readings.')
  let previous = -1
  const samples = Array.from(input.signedWidthSamplesPx, ({ distancePx, leftPx, rightPx }) => {
    check(Number.isFinite(distancePx) && distancePx > previous && distancePx <= axis.length && distancePx >= 0
      && Number.isFinite(leftPx) && leftPx <= 0 && Number.isFinite(rightPx) && rightPx >= 0, 'Invalid source flow distance or signed section width.')
    previous = distancePx
    return { distancePx, leftPx, rightPx }
  })
  check(samples[0].distancePx === 0 && samples.at(-1)?.distancePx === axis.length, 'Source flow sections must cover both axis endpoints.')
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
  const start = finite(mark.startAngleDeg, 'Invalid source context arc start angle.') % 360
  const sweep = finite(mark.signedSweepDeg, 'Invalid source context arc span.')
  check(Math.abs(sweep) <= 360, 'Source context arc cannot exceed a full turn.')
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
  identifier(mark.id, 'Source context requires a display ID.')
  identifier(mark.role, 'Source context requires a layer role.')
  const identity = { id: 'context:' + mark.id, role: mark.role, sourceSeq: sourceSeq(mark.sourceSeq) }
  if (mark.kind === 'text') {
    check(typeof mark.text === 'string' && mark.text.length, 'Invalid source context text.')
    check(mark.fontFamily === undefined || typeof mark.fontFamily === 'string', 'Invalid source font name.')
    check(mark.fontWeight === undefined || typeof mark.fontWeight === 'string' || Number.isFinite(mark.fontWeight), 'Invalid source font weight.')
    check(mark.textAnchor === undefined || ['start', 'middle', 'end'].includes(mark.textAnchor), 'Invalid source text anchor.')
    return {
      ...identity, fill: rgb(mark.fillRgb), label: {
        position: checked(point(mark.positionPx)), text: mark.text, fontSize: positive(mark.fontSizePx, 'Invalid source font size.'),
        fontFamily: mark.fontFamily, fontWeight: mark.fontWeight,
        rotate: mark.rotateDeg === undefined ? undefined : finite(mark.rotateDeg, 'Invalid source text rotation.'),
        anchor: mark.textAnchor,
      },
    }
  }
  let path: string | null
  if (mark.kind === 'arc') path = contextArc(mark, checked)
  else {
    const { kind, points } = mark
    check(['line', 'polyline', 'polygon'].includes(kind) && array(points)
      && (kind === 'line' ? points.length === 2 : points.length >= (kind === 'polygon' ? 3 : 2)), 'Invalid source context polyline point count.')
    path = segmentPath(Array.from(points, p => checked(point(p))), kind === 'polygon')
  }
  const fill = mark.fillRgb == null ? undefined : rgb(mark.fillRgb)
  const stroke = mark.stroke == null ? undefined : sourceStroke(mark.stroke)
  check(fill || stroke, 'Source context requires usable fill or stroke.')
  return path ? { ...identity, path, fill, stroke } : null
}

function sourcePayload(data: SkyLensComparisonRadarSourceData, center: Point, checked: PointCheck): Payload {
  const { sourceDisplay: display, variant } = data
  const {
    axesClockwiseFromTop, attributesClockwiseFromTop, attributeLabelsClockwiseFromTop,
    scoreRing: ring, profileStroke, profileSourceSeq, distributionDisplayProxy, context = [],
  } = display
  check([display.rawAttributeValues, display.rawRelativeRankings, display.rawDominatingScore,
    display.rawDistributionSamples, display.rawExclusiveRecordCount].every(v => v == null), 'Retain unknown original statistics for source readings.')
  const marks: SkyLensComparisonRadarMark[] = []
  check(array(axesClockwiseFromTop, 6), 'Keep six independent source radar axes.')
  check(attributeLabelsClockwiseFromTop === undefined || array(attributeLabelsClockwiseFromTop, 6), 'Source labels must match six axes.')
  const axes = Array.from(axesClockwiseFromTop, (sourceAxis, i) => {
    const id = axisIds[i]
    const label = attributeLabelsClockwiseFromTop?.[i] ?? 'Attr. ' + id
    check(typeof label === 'string', 'Source axis labels must be text.')
    const start = checked(point(sourceAxis.startPx))
    const end = checked(point(sourceAxis.endPx))
    marks.push({ id: 'axis:' + id, role: 'axis', axisId: id, sourceSeq: sourceSeq(sourceAxis.sourceSeq),
      path: segmentPath([start, end]), stroke: sourceStroke(sourceAxis.stroke) })
    return { id, angle: finite(sourceAxis.angleDeg, 'Invalid source axis angle.'),
      length: positive(sourceAxis.lengthPx, 'Invalid source axis length.'), start, end, label }
  })

  let profiles: GeometryProfile[]
  let scoreRing: SkyLensComparisonRadarGeometry['scoreRing'] = null
  if (variant === 'exclusive-popup') {
    const { skylineProfiles, visibleExclusiveProfiles } = display
    check(ring === undefined && attributesClockwiseFromTop === undefined && !profileStroke,
      'Source exclusivity popup requires a separate comparison and gray outline.')
    check(array(skylineProfiles) && skylineProfiles.length > 0 && array(visibleExclusiveProfiles), 'Source exclusivity popup requires a comparator and visible gray line.')
    const observedProfile = (profile: SourceProfile, isExclusive: boolean) => {
      check(profile.rawAttributes === null, 'Original attribute values of the source outline are unknown.')
      const seq = sourceSequences(profile.sourceSeq)
      check(isExclusive ? profile.point === null : Boolean(profile.point), 'Invalid source outline identity.')
      check(Array.from(profile.verticesClockwiseFromTop).every(vertex => vertex.rankCircle === undefined), 'Source exclusivity popup has no rank circles.')
      return sourceProfile(isExclusive ? 'visible-' + seq[0] : profile.point!,
        isExclusive ? 'exclusive-profile' : 'skyline-profile',
        profile.verticesClockwiseFromTop, seq, sourceStroke(profile.stroke), axes, marks, checked, profile.groupCompositeLayers)
    }
    profiles = Array.from(skylineProfiles, profile => observedProfile(profile, false))
    const grayProfiles = Array.from(visibleExclusiveProfiles, profile => observedProfile(profile, true))
    grayProfiles.sort((a, b) => a.sourceSeq![0] - b.sourceSeq![0])
    profiles.push(...grayProfiles)
  } else {
    check(attributesClockwiseFromTop && profileStroke && profileSourceSeq && ring, 'Source radar requires attribute positions, outline and blue ring.')
    check(Array.from(attributesClockwiseFromTop).every(vertex => vertex.rankCircle !== undefined), 'Each source radar axis requires a separate rank circle.')
    profiles = [sourceProfile(display.id, 'skyline-profile', attributesClockwiseFromTop,
      sourceSequences(profileSourceSeq), sourceStroke(profileStroke), axes, marks, checked)]
    scoreRing = { ...ellipse(ring, checked), score: null, stroke: sourceStroke(ring.stroke) }
    marks.push({ id: 'score-ring', role: 'score-ring', sourceSeq: sourceSeq(ring.sourceSeq),
      ellipse: scoreRing, stroke: scoreRing.stroke })
  }

  let flows: GeometryFlow[] = []
  if (variant !== 'radar') {
    check(array(distributionDisplayProxy, 6), 'Source popup requires flow widths on six axes.')
    flows = Array.from(distributionDisplayProxy, (entry, i) => sourceFlow(entry, axes[i], center, marks, checked))
  } else check(distributionDisplayProxy === undefined, 'Ordinary radar has no source popup axis flow.')
  check(array(context), 'Source context must be a mark array.')
  for (const item of context) {
    const mark = contextMark(item, checked)
    if (mark) marks.push(mark)
  }
  check(new Set(marks.map(mark => mark.id)).size === marks.length, 'Source mark IDs must be unique.')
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
  const transform = box(viewport.transform, 'Source transform requires finite positive scaling and finite translation.')
  const [sx, sy, tx, ty] = transform
  check(sx > 0 && sy > 0 && Number.isFinite(scene[0] * sx + tx) && Number.isFinite(scene[1] * sy + ty),
    'Source transform requires finite positive scaling and finite translation.')
  check(viewport.clipToFrame === undefined || viewport.clipToFrame === true, 'Clip source output to the fixed review frame.')
  const clipBox = viewport.clipBox === undefined ? null : box(viewport.clipBox, 'Use four finite coordinates for the source crop.')
  if (clipBox) check(clipBox[2] > clipBox[0] && clipBox[3] > clipBox[1]
    && Number.isFinite(clipBox[2] - clipBox[0]) && Number.isFinite(clipBox[3] - clipBox[1]), 'Source crop width and height must be finite and positive.')
  return { outputFrame, transform, clipBox }
}

function sourceCoordinates(transform: Box | null): PointCheck {
  if (transform === null) return p => p
  const [sx, sy, tx, ty] = transform
  return p => {
    check(Number.isFinite(p[0] * sx + tx) && Number.isFinite(p[1] * sy + ty), 'Source geometry exceeds finite display coordinates.')
    return p
  }
}

function checkSourceLengths(marks: readonly SkyLensComparisonRadarMark[], transform: Box | null): void {
  if (transform === null) return
  const scale = Math.max(transform[0], transform[1])
  for (const { stroke, label } of marks) {
    const lengths = stroke ? [stroke.width, stroke.dashOffset, ...stroke.dashArray] : []
    if (label) lengths.push(label.fontSize)
    check(lengths.every(n => Number.isFinite(n * scale)), 'Source stroke or font size exceeds finite coordinates.')
  }
}

export function skylensComparisonRadarGeometry(data: SkyLensComparisonRadarData): SkyLensComparisonRadarGeometry {
  check(data && ['radar', 'encoding-popup', 'exclusive-popup'].includes(data.variant), 'Invalid SkyLens radar view type.')
  check(dictionary(data.layout) && dictionary(data.style), 'Specify radar layout and style.')
  const scene = frame(data.layout.frame)
  const layoutCenter = point(data.layout.center)
  const background = paint(data.style.background)
  const { inputKind, variant } = data
  if (inputKind === 'record') {
    check(data.sourceDisplay == null && data.sourceViewport == null, 'Actual records must be independent of source figure display settings.')
    check(data.record === null || dictionary(data.record), 'Provide an actual radar record or null.')
    return immutable({
      inputKind, variant, frame: scene, center: layoutCenter, displayId: null, recordId: data.record?.id ?? null,
      viewBox: '0 0 ' + scene.join(' '), transform: null, clipBox: null, background, ...rawPayload(data, layoutCenter),
    })
  }
  check(inputKind === 'display-proxy', 'Invalid SkyLens radar input type.')
  check(data.record === null && data.options == null, 'Keep source display readings separate from actual records.')
  check(dictionary(data.sourceDisplay), 'Provide observations from the source radar display.')
  const displayId = data.sourceDisplay.id
  identifier(displayId, 'Source radar requires a display ID.')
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
