import { polar } from '../_shared/smartadp.ts'

type Pair = readonly [number, number]
type Point = ReturnType<typeof polar>
type Transform = readonly [sx: number, sy: number, tx: number, ty: number]

export interface FpsseerDistributionRecord {
  id: string
  /** Counts ordered from 1 through 60 FPS. Null indicates an unavailable histogram. */
  counts: readonly number[] | null
}

export interface FpsseerDistributionDisplay {
  id: string
  relativeRadii: readonly (number | null)[]
  sampleCount: number | null
  observedBaseFill: string
  /** Source placement of the profile relative to the disk center, in layout units. */
  profileOffset?: Pair
}

export interface FpsseerDistributionOptions {
  mode: 'absolute' | 'cumulative'
  cumulativeNormalizer: 'total' | 'peak'
  hovered: boolean
  showReferenceCircle: boolean
}

export interface FpsseerDistributionLayout {
  frame: Pair
  center: Pair
  radius: number
}

export interface FpsseerDistributionStyle {
  background: string
  baseStroke?: string
  baseStrokeWidth?: number
  profileFill: string
  profileStroke: string
  profileWidth: number
  sampleCountDomain: Pair
  sampleCountColors: readonly string[]
  unknownCountFill: string
  hoverCountDomain: Pair
  hoverRadiusRange: Pair
}

export interface FpsseerDistributionSourceViewport {
  frame: Pair
  transform: Transform
  clipToFrame: true
}

export interface FpsseerDistributionData {
  inputKind: 'record' | 'display-proxy'
  record: FpsseerDistributionRecord | null
  display: FpsseerDistributionDisplay | null
  options: FpsseerDistributionOptions
  layout: FpsseerDistributionLayout
  style: FpsseerDistributionStyle
  sourceViewport: FpsseerDistributionSourceViewport | null
}

interface FpsseerDistributionBin {
  fps: number
  count: number | null
  cumulativeCount: number | null
  angle: number
  relativeRadius: number | null
  radius: number | null
  point: Point | null
}

export interface FpsseerDistributionGeometry {
  inputKind: FpsseerDistributionData['inputKind']
  mode: FpsseerDistributionOptions['mode']
  recordId: string | null
  state: 'ready' | 'zero' | 'unknown' | 'partial'
  sampleCount: number | null
  peakCount: number | null
  countColor: string
  baseFill: string | null
  profileFill: string
  profileCenter: Pair
  outerRadius: number
  bins: FpsseerDistributionBin[]
  polygon: string | null
  segments: string | null
  frame: Pair
  layout: FpsseerDistributionLayout
  style: FpsseerDistributionStyle
  sourceViewport: FpsseerDistributionSourceViewport | null
}

const BIN_COUNT = 60
// Keep SVG geometry within the browser's representable length and size ranges.
const MAX_SVG_LENGTH = 33_554_428
const MIN_SVG_SIZE = 2 ** -20

function requireValue(condition: unknown, field: string): asserts condition {
  if (!condition) throw new TypeError('Invalid FPSSeer glyph input ·' + field)
}

function count(value: number) {
  requireValue(Number.isSafeInteger(value) && value >= 0, 'sample count')
  return value
}

function identifier(value: string) {
  requireValue(typeof value === 'string' && value.trim().length > 0, 'id')
  return value
}

function color(value: string) {
  requireValue(typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value), 'color')
  return value
}

function svg(value: number, field: string) {
  requireValue(Number.isFinite(value) && Math.abs(value) <= MAX_SVG_LENGTH &&
    (value === 0 || Math.fround(value) !== 0), field + ' SVG length')
  return value
}

function size(value: number, field: string) {
  requireValue(Math.fround(svg(value, field)) > MIN_SVG_SIZE, field + ' SVG size')
  return value
}

function width(value: number, field: string) {
  requireValue(svg(value, field) >= 0, field)
  return value
}

function pair(values: Pair, read: (value: number) => number, field: string): Pair {
  requireValue(Array.isArray(values) && values.length === 2, field)
  return [read(values[0]), read(values[1])]
}

function countDomain(values: Pair, field: string) {
  const domain = pair(values, count, field)
  requireValue(domain[1] > domain[0], field)
  return domain
}

function readOptions(options: FpsseerDistributionOptions): FpsseerDistributionOptions {
  requireValue(options && (options.mode === 'absolute' || options.mode === 'cumulative'), 'mode')
  requireValue(options.cumulativeNormalizer === 'total' || options.cumulativeNormalizer === 'peak', 'cumulative normalizer')
  requireValue(typeof options.hovered === 'boolean' && typeof options.showReferenceCircle === 'boolean', 'options')
  const { mode, cumulativeNormalizer, hovered, showReferenceCircle } = options
  return { mode, cumulativeNormalizer, hovered, showReferenceCircle }
}

function readLayout(layout: FpsseerDistributionLayout): FpsseerDistributionLayout {
  requireValue(layout, 'layout')
  return {
    frame: pair(layout.frame, value => size(value, 'frame'), 'frame'),
    center: pair(layout.center, value => svg(value, 'center'), 'center'),
    radius: size(layout.radius, 'radius'),
  }
}

function readStyle(style: FpsseerDistributionStyle): FpsseerDistributionStyle {
  requireValue(style && Array.isArray(style.sampleCountColors) && style.sampleCountColors.length >= 2, 'sample count colors')
  const hoverRadiusRange = pair(style.hoverRadiusRange, value => size(value, 'hover radius'), 'hover radius range')
  requireValue(hoverRadiusRange[1] >= hoverRadiusRange[0], 'hover radius range')
  const baseStrokeWidth = width(style.baseStrokeWidth === undefined ? 0 : style.baseStrokeWidth, 'reference stroke width')
  requireValue(baseStrokeWidth === 0 || style.baseStroke !== undefined, 'reference stroke color')
  return {
    background: color(style.background),
    baseStroke: style.baseStroke === undefined ? undefined : color(style.baseStroke),
    baseStrokeWidth,
    profileFill: color(style.profileFill),
    profileStroke: color(style.profileStroke),
    profileWidth: width(style.profileWidth, 'profile stroke width'),
    sampleCountDomain: countDomain(style.sampleCountDomain, 'sample count domain'),
    sampleCountColors: Array.from(style.sampleCountColors, color),
    unknownCountFill: color(style.unknownCountFill),
    hoverCountDomain: countDomain(style.hoverCountDomain, 'hover count domain'),
    hoverRadiusRange,
  }
}

function readViewport(viewport: FpsseerDistributionSourceViewport | null): FpsseerDistributionSourceViewport | null {
  if (viewport === null) return null
  requireValue(viewport?.clipToFrame === true && Array.isArray(viewport.transform) && viewport.transform.length === 4, 'source viewport')
  const [sx, sy, tx, ty] = viewport.transform
  return {
    frame: pair(viewport.frame, value => size(value, 'source frame'), 'source frame'),
    transform: [size(sx, 'scale'), size(sy, 'scale'), svg(tx, 'translation'), svg(ty, 'translation')],
    clipToFrame: true,
  }
}

function readBinValues<T>(values: readonly T[], read: (value: T) => T, field: string): T[] {
  requireValue(Array.isArray(values) && values.length === BIN_COUNT, field + ' must have 60 bins')
  return Array.from(values, read)
}

function readRecord(record: FpsseerDistributionRecord | null): FpsseerDistributionRecord | null {
  if (record === null) return null
  requireValue(record, 'record')
  return {
    id: identifier(record.id),
    counts: record.counts === null ? null : readBinValues(record.counts, count, 'sample count'),
  }
}

function fraction(value: number, [low, high]: Pair) {
  return (Math.max(low, Math.min(high, value)) - low) / (high - low)
}

function samplingColor(sampleCount: number | null, style: FpsseerDistributionStyle) {
  if (sampleCount === null) return style.unknownCountFill
  const ramp = style.sampleCountColors
  const position = fraction(sampleCount, style.sampleCountDomain) * (ramp.length - 1)
  const index = Math.min(ramp.length - 2, Math.floor(position))
  const t = position - index
  const channels = [1, 3, 5].map(offset => {
    const start = Number.parseInt(ramp[index].slice(offset, offset + 2), 16)
    const end = Number.parseInt(ramp[index + 1].slice(offset, offset + 2), 16)
    return Math.round(start + t * (end - start)).toString(16).padStart(2, '0')
  })
  return '#' + channels.join('')
}

function pointText(point: Point) {
  return `${point.x},${point.y}`
}

function partialPath(bins: FpsseerDistributionBin[]) {
  const firstGap = bins.findIndex(bin => bin.point === null)
  const ordered = [...bins.slice(firstGap + 1), ...bins.slice(0, firstGap)]
  let path = ''
  let run: Point[] = []
  for (const bin of [...ordered, null]) {
    if (bin?.point) {
      run.push(bin.point)
    } else if (run.length) {
      const [start, ...rest] = run
      const line = rest.length ? rest : [start]
      path += `M ${pointText(start)} L ${line.map(pointText).join(' ')} `
      run = []
    }
  }
  return path.trimEnd() || null
}

function checkCoordinates(layout: FpsseerDistributionLayout, radius: number, bins: FpsseerDistributionBin[], transform?: Transform) {
  const [cx, cy] = layout.center
  const [sx, sy, tx, ty] = transform ?? [1, 1, 0, 0]
  const point = ({ x, y }: Point) => ({
    x: svg(sx * svg(x, 'x') + tx, 'placed x'),
    y: svg(sy * svg(y, 'y') + ty, 'placed y'),
  })
  const topLeft = point({ x: cx - radius, y: cy - radius })
  const bottomRight = point({ x: cx + radius, y: cy + radius })
  size(Math.fround(bottomRight.x) - Math.fround(topLeft.x), 'placed disk width')
  size(Math.fround(bottomRight.y) - Math.fround(topLeft.y), 'placed disk height')
  for (const bin of bins) {
    if (bin.point) point(bin.point)
  }
}

export function fpsseerDistributionGeometry(data: FpsseerDistributionData): FpsseerDistributionGeometry {
  requireValue(data && (data.inputKind === 'record' || data.inputKind === 'display-proxy'), 'input kind')
  const { inputKind } = data
  const options = readOptions(data.options)
  const layout = readLayout(data.layout)
  const style = readStyle(data.style)
  const sourceViewport = readViewport(data.sourceViewport)
  requireValue(inputKind === 'display-proxy' || sourceViewport === null, 'source viewport is only for display proxies')
  requireValue(inputKind === 'record' ? data.display === null : data.record === null && data.display, 'record and display inputs')

  const record = readRecord(data.record)
  const counts = record?.counts ?? null
  const peakCount = counts === null ? null : Math.max(...counts)
  const sampleCount = data.display ? (data.display.sampleCount === null ? null : count(data.display.sampleCount))
    : counts === null ? null : count(counts.reduce((total, value) => total + value, 0))
  const countColor = data.display ? color(data.display.observedBaseFill) : samplingColor(sampleCount, style)
  const hover = options.hovered && sampleCount !== null ? fraction(sampleCount, style.hoverCountDomain) : null
  const [minimumRadius, maximumRadius] = style.hoverRadiusRange
  const outerRadius = hover === null ? layout.radius : minimumRadius + hover * (maximumRadius - minimumRadius)
  const cumulative = options.mode === 'cumulative'
  const denominator = cumulative && options.cumulativeNormalizer === 'total' ? sampleCount : peakCount
  const displayRadii = data.display ? readBinValues(data.display.relativeRadii, value => {
    requireValue(value === null || Number.isFinite(value) && value >= 0, 'display relative radius')
    return value
  }, 'display radius') : null

  const profileOffset = data.display?.profileOffset
  const [dx, dy] = profileOffset === undefined ? [0, 0]
    : pair(profileOffset, value => svg(value, 'profile offset'), 'profile offset')
  const cx = svg(layout.center[0] + dx, 'profile center')
  const cy = svg(layout.center[1] + dy, 'profile center')
  let cumulativeCount = 0
  const bins = Array.from({ length: BIN_COUNT }, (_, index) => {
    const fps = index + 1
    const binCount = counts === null ? null : counts[index]
    cumulativeCount += binCount ?? 0
    const relativeRadius = displayRadii ? displayRadii[index] : binCount === null ? null
      : denominator === 0 ? 0 : (cumulative ? cumulativeCount : binCount) / denominator!
    const angle = fps * 360 / BIN_COUNT
    const radius = relativeRadius === null ? null : width(outerRadius * relativeRadius, 'profile radius')
    return {
      fps, count: binCount, cumulativeCount: binCount === null ? null : cumulativeCount, angle, relativeRadius, radius,
      point: radius === null ? null : polar(cx, cy, radius, angle - 90),
    }
  })
  checkCoordinates(layout, outerRadius, bins, sourceViewport?.transform)

  const known = bins.filter(bin => bin.radius !== null).length
  const state = known === 0 ? 'unknown' : known < BIN_COUNT ? 'partial'
    : bins.some(bin => bin.radius! > 0) ? 'ready' : 'zero'
  return {
    inputKind, mode: options.mode, recordId: data.display ? identifier(data.display.id) : record?.id ?? null,
    state, sampleCount, peakCount, countColor, outerRadius, bins, profileCenter: [cx, cy],
    baseFill: cumulative || options.showReferenceCircle ? countColor : null,
    profileFill: cumulative ? style.profileFill : countColor,
    polygon: state === 'ready' ? bins.map(bin => pointText(bin.point!)).join(' ') : null,
    segments: state === 'partial' ? partialPath(bins) : null,
    frame: sourceViewport?.frame ?? layout.frame, layout, style, sourceViewport,
  }
}

/** Use a one-unit profile stroke when converting a source display without an explicit record style. */
export function fpsseerDistributionWithRecord(
  template: FpsseerDistributionData,
  record: FpsseerDistributionRecord | null,
  options = template.options,
  layout = template.layout,
  style = template.inputKind === 'display-proxy' ? { ...template.style, profileWidth: 1 } : template.style,
): FpsseerDistributionData {
  const result: FpsseerDistributionData = {
    inputKind: 'record', record: readRecord(record), display: null, sourceViewport: null,
    options: readOptions(options), layout: readLayout(layout), style: readStyle(style),
  }
  fpsseerDistributionGeometry(result)
  return result
}
