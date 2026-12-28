import { layoutCopeGlyph, type ValueRange } from './cope.ts'
import { annularPath, polar } from '../_shared/smartadp.ts'

type Pair = readonly [number, number]
type DisplayTransform = readonly [number, number, number, number]

export interface CopeRecord {
  id: string
  label?: string
  series: readonly { time: string; value: number | null }[] | null
  relativeToTarget: number | null
  relativeToLocation: number | null
  distance: number | null
}

export interface CopeDailyAqiRecord extends Omit<CopeRecord, 'series'> {
  dailyAqi: readonly { time: string; value: number | null }[]
}

export interface CopeRecordOptions {
  valueDomain: Pair
  thresholds: Pair
  distanceDomain: Pair
  circleScale: 'radius' | 'area'
}

export interface CopeRecordPresentation {
  layout: {
    stemX: number
    barStartY: number
    barStep: number
    barHeight: number
    stemWidth: number
    radiusMax: number
    ringWidth: number
    barMaxLength: number
    bottomGap: number
    padding: number
  }
  style: { background: string; stemColor: string; ringColor: string }
}

export interface CopeRecordDisplay {
  frame: Pair
  center: Pair
  /** Native-to-frame scales and translations. All mark measurements are in native units. */
  transform: DisplayTransform
  stemStart: number
  stemWidth: number
  barHeight: number
  clipToFrame: boolean
  radius: number | null
  darkness: number | null
  ringFraction: number | null
  ringWidth: number | null
  bars: readonly {
    row: number
    width: number | null
    range: ValueRange | null
    visiblePrefixWidth: number | null
    censored: boolean
  }[]
}

export interface CopeRecordRawData {
  inputKind: 'record'
  record: CopeRecord | null
  options: CopeRecordOptions
  display: null
  presentation: CopeRecordPresentation
}

export interface CopeRecordDisplayData {
  inputKind: 'display-proxy'
  record: null
  options: null
  display: CopeRecordDisplay
  presentation: CopeRecordPresentation
}

export type CopeRecordData = CopeRecordRawData | CopeRecordDisplayData

type Box = { x: number; y: number; width: number; height: number }
type Bar = {
  row: number
  time: string | null
  value: number | null
  range: ValueRange | null
  width: number | null
  visiblePrefixWidth: number | null
  state: 'value' | 'observed' | 'observed-prefix' | 'unknown'
}
type Ring = { kind: 'arc'; d: string } | { kind: 'circle'; cx: number; cy: number; r: number; width: number }

export interface CopeRecordGeometry {
  inputKind: CopeRecordData['inputKind']
  state: 'ready' | 'unknown-record'
  recordId: string | null
  label: string | null
  seriesState: 'known' | 'empty' | 'unknown' | 'display-proxy'
  rowCount: number | null
  bars: (Bar & { rect: (Box & { fill: string }) | null })[]
  radius: number | null
  darkness: number | null
  ringFraction: number | null
  ringWidth: number | null
  center: Pair
  stem: { x1: number; y1: number; x2: number; y2: number; width: number } | null
  disk: { cx: number; cy: number; r: number; fill: string } | null
  ring: Ring | null
  bounds: Box
  viewBox: string
  style: CopeRecordPresentation['style']
  clipToFrame: boolean
  transform: DisplayTransform | null
}

function invalid(field: string): never {
  throw new Error('Invalid COPE ' + field)
}

function object(value: unknown, field: string) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid(field)
}

function finite(value: number, field: string, min = -Infinity, max = Infinity): number {
  if (!Number.isFinite(value) || value < min || value > max) invalid(field)
  return value
}

function nullable(value: number | null, field: string, min: number, max = Infinity) {
  return value === null ? null : finite(value, field, min, max)
}

function positive(value: number, field: string) {
  if (finite(value, field) <= 0) invalid(field)
  return value
}

function pair(input: Pair, field: string): Pair {
  if (!Array.isArray(input) || input.length !== 2) invalid(field)
  return [finite(input[0], field), finite(input[1], field)]
}

function domain(input: Pair, field: string): Pair {
  const result = pair(input, field)
  if (result[0] >= result[1]) invalid(field)
  return result
}

function color(value: string, field: string) {
  if (typeof value !== 'string' || !/^#[\da-f]{6}$/i.test(value)) invalid(field + ' color')
  return value
}

function readPresentation(input: CopeRecordPresentation): CopeRecordPresentation {
  object(input, 'presentation')
  const { layout, style } = input
  object(layout, 'layout')
  object(style, 'style')
  return {
    layout: {
      stemX: finite(layout.stemX, 'stemX'), barStartY: finite(layout.barStartY, 'barStartY'),
      barStep: positive(layout.barStep, 'barStep'), barHeight: positive(layout.barHeight, 'barHeight'),
      stemWidth: finite(layout.stemWidth, 'stemWidth', 0), radiusMax: positive(layout.radiusMax, 'radiusMax'),
      ringWidth: finite(layout.ringWidth, 'ringWidth', 0), barMaxLength: positive(layout.barMaxLength, 'barMaxLength'),
      bottomGap: finite(layout.bottomGap, 'bottomGap', 0), padding: finite(layout.padding, 'padding', 0),
    },
    style: {
      background: color(style.background, 'background'),
      stemColor: color(style.stemColor, 'stemColor'),
      ringColor: color(style.ringColor, 'ringColor'),
    },
  }
}

function readOptions(input: CopeRecordOptions): CopeRecordOptions {
  object(input, 'options')
  const valueDomain = domain(input.valueDomain, 'valueDomain')
  const thresholds = pair(input.thresholds, 'thresholds')
  if (thresholds[0] < valueDomain[0] || thresholds[1] > valueDomain[1] || thresholds[0] > thresholds[1]) {
    invalid('thresholds')
  }
  const { circleScale } = input
  if (circleScale !== 'radius' && circleScale !== 'area') invalid('circleScale')
  return { valueDomain, thresholds, distanceDomain: domain(input.distanceDomain, 'distanceDomain'), circleScale }
}

function readRecord(input: CopeRecord | null, options: CopeRecordOptions): CopeRecord | null {
  if (input === null) return null
  object(input, 'record')
  const { id, label } = input
  if (typeof id !== 'string' || !id.trim()) invalid('record ID')
  if (label !== undefined && typeof label !== 'string') invalid('record label')
  if (input.series !== null && !Array.isArray(input.series)) invalid('series')
  const times = new Set<string>()
  const series = input.series === null ? null : Array.from(input.series, point => {
    object(point, 'series entry')
    const { time, value } = point
    if (typeof time !== 'string' || !time.trim() || times.has(time)) invalid('series time')
    times.add(time)
    return { time, value: nullable(value, 'series value', ...options.valueDomain) }
  })
  return {
    id, ...(label === undefined ? {} : { label }), series,
    relativeToTarget: nullable(input.relativeToTarget, 'relativeToTarget', 0, 1),
    relativeToLocation: nullable(input.relativeToLocation, 'relativeToLocation', 0, 1),
    distance: nullable(input.distance, 'distance', ...options.distanceDomain),
  }
}

function unitValue(value: number, [min, max]: Pair) {
  const span = max - min
  return Number.isFinite(span) ? (value - min) / span : (value / 2 - min / 2) / (max / 2 - min / 2)
}

function rawBars(record: CopeRecord | null, scale: CopeRecordOptions, layout: CopeRecordPresentation['layout']): Bar[] {
  const [low, high] = scale.thresholds
  let previousTop = -Infinity
  return record?.series?.map(({ time, value }, index): Bar => {
    const row = layout.barStartY + index * layout.barStep
    // Validate the ordinate rendered by layoutCopeGlyph for every time slot.
    const top = svgNumber(row - layout.barHeight / 2)
    if (top <= previousTop) invalid('SVG collapsed time rows')
    previousTop = top
    if (value === null) return { row, time, value, range: null, width: null, visiblePrefixWidth: null, state: 'unknown' }
    const width = unitValue(value, scale.valueDomain) * layout.barMaxLength
    if (value > scale.valueDomain[0] && width === 0) invalid('SVG collapsed bar')
    return { row, time, value, range: value <= low ? 'low' : value <= high ? 'middle' : 'high',
      width, visiblePrefixWidth: null, state: 'value' }
  }) ?? []
}

function proxyBars(input: CopeRecordDisplay['bars']): Bar[] {
  if (!Array.isArray(input)) invalid('display bars')
  return Array.from(input, bar => {
    object(bar, 'display bar')
    const { range, censored } = bar
    if (range !== null && range !== 'low' && range !== 'middle' && range !== 'high') invalid('display bar range')
    if (typeof censored !== 'boolean') invalid('display bar censored')
    const width = nullable(bar.width, 'display bar width', 0)
    const visiblePrefixWidth = nullable(bar.visiblePrefixWidth, 'display bar visiblePrefixWidth', 0)
    if ((censored && width !== null) || (!censored && visiblePrefixWidth !== null) ||
        (range === null && ((width ?? 0) > 0 || visiblePrefixWidth !== null))) invalid('display bar evidence')
    return {
      row: finite(bar.row, 'display bar row'), range, width, visiblePrefixWidth, time: null, value: null,
      state: width !== null ? 'observed' : visiblePrefixWidth !== null ? 'observed-prefix' : 'unknown',
    }
  })
}

function svgNumber(value: number) {
  const round = Math.fround(value)
  if (!Number.isFinite(round) || (value !== 0 && round === 0)) invalid('SVG number')
  return round
}

function svgLengths(...values: number[]) {
  // Edge clamps SVGLength attributes at this magnitude, even when the values fit Float32.
  for (const value of values) {
    svgNumber(value)
    if (Math.abs(value) > 33_554_428) invalid('SVG length range')
  }
}

function svgSpan(start: number, end: number) {
  const a = svgNumber(start)
  const b = svgNumber(end)
  svgNumber(end - start)
  if (a === b) invalid('SVG collapsed span')
}

function displayTransform(input: DisplayTransform): DisplayTransform {
  if (!Array.isArray(input) || input.length !== 4) invalid('display transform')
  const values: DisplayTransform = [
    positive(input[0], 'display transform'), positive(input[1], 'display transform'),
    finite(input[2], 'display transform'), finite(input[3], 'display transform'),
  ]
  values.forEach(svgNumber)
  return values
}

export function copeRecordGeometry(data: CopeRecordData): CopeRecordGeometry {
  object(data, 'data')
  const { layout, style } = readPresentation(data.presentation)
  const kind = data.inputKind
  const isRaw = kind === 'record'
  if (!isRaw && kind !== 'display-proxy') invalid('inputKind')
  if (isRaw && data.display !== null) invalid('raw display')
  if (!isRaw && (data.record !== null || data.options !== null)) invalid('display raw fields')
  const scale = isRaw ? readOptions(data.options) : null
  const record = scale ? readRecord(data.record, scale) : null
  const proxy = isRaw ? null : data.display
  if (!isRaw) {
    object(proxy, 'display')
    if (typeof proxy?.clipToFrame !== 'boolean') invalid('display clipToFrame')
  }
  const rows = proxy ? proxyBars(proxy.bars) : rawBars(record, scale!, layout)
  const transform = proxy ? displayTransform(proxy.transform) : null
  const clipToFrame = proxy?.clipToFrame ?? false
  const frame = proxy ? pair(proxy.frame, 'display frame') : null
  if (frame && (frame[0] <= 0 || frame[1] <= 0)) invalid('display frame')
  const center = proxy ? pair(proxy.center, 'display center') : [
    layout.stemX,
    layout.barStartY + Math.max(0, rows.length - 1) * layout.barStep + layout.barHeight / 2 +
      layout.bottomGap + layout.radiusMax + layout.ringWidth,
  ] as const
  const stemStart = proxy ? finite(proxy.stemStart, 'display stemStart') : layout.barStartY - layout.barHeight / 2
  const stemWidth = proxy ? finite(proxy.stemWidth, 'display stemWidth', 0) : layout.stemWidth
  const barHeight = proxy ? positive(proxy.barHeight, 'display barHeight') : layout.barHeight
  const ringWidth = proxy ? nullable(proxy.ringWidth, 'display ringWidth', 0) : layout.ringWidth
  const ringFraction = proxy ? nullable(proxy.ringFraction, 'display ringFraction', 0, 1) : record?.relativeToLocation ?? null
  const darkness = proxy ? nullable(proxy.darkness, 'display darkness', 0, 1) :
    record?.distance == null ? null : 1 - unitValue(record.distance, scale!.distanceDomain)
  const nativeRadius = proxy ? nullable(proxy.radius, 'display radius', 0) : null
  const rawStrength = record?.relativeToTarget ?? null
  const relativeRadius = proxy ? (nativeRadius === null ? null : 1) :
    rawStrength === null ? null : scale!.circleScale === 'area' ? Math.sqrt(rawStrength) : rawStrength
  const widths = rows.map(bar => bar.width ?? bar.visiblePrefixWidth ?? 0)
  const lengthScale = proxy ? widths.reduce((max, width) => Math.max(max, width), 1) : layout.barMaxLength
  const marks = layoutCopeGlyph({
    frame: frame ? [...frame] : [0, 0], center: [...center], stemStart, stemWidth, barHeight, lengthScale,
    radiusScale: proxy ? nativeRadius ?? 0 : layout.radiusMax, relativeRadius: relativeRadius ?? 0,
    darkness: darkness ?? 0, ringFraction: ringFraction ?? 0, ringWidth: ringWidth ?? 0,
    bars: rows.map(({ row, range }, index) => ({ row, range, length: widths[index] / lengthScale })),
  })
  const radius = relativeRadius === null ? null : marks.radius
  if (!proxy && relativeRadius !== null && relativeRadius > 0 && radius === 0) invalid('SVG collapsed radius')
  const [cx, cy] = center
  const disk = radius !== null && radius > 0 && darkness !== null ? { cx, cy, r: radius, fill: marks.diskFill } : null
  const stem = (record || proxy) && stemWidth > 0 && stemStart !== cy ?
    { x1: cx, y1: stemStart, x2: cx, y2: cy, width: stemWidth } : null

  const [sx, sy, tx, ty] = transform ?? [1, 1, 0, 0]
  const bounds = { x: frame ? 0 : cx, y: frame ? 0 : Math.min(stemStart, cy),
    right: frame?.[0] ?? cx, bottom: frame?.[1] ?? Math.max(stemStart, cy) }
  function include(left: number, top: number, right: number, bottom: number) {
    const x1 = left * sx + tx, y1 = top * sy + ty, x2 = right * sx + tx, y2 = bottom * sy + ty
    svgSpan(left, right)
    svgSpan(top, bottom)
    svgSpan(x1, x2)
    svgSpan(y1, y2)
    if (!clipToFrame) {
      bounds.x = Math.min(bounds.x, x1)
      bounds.y = Math.min(bounds.y, y1)
      bounds.right = Math.max(bounds.right, x2)
      bounds.bottom = Math.max(bounds.bottom, y2)
    }
  }

  if (stem) {
    svgLengths(cx, stemStart, cy, stemWidth)
    include(cx - stemWidth / 2, Math.min(stemStart, cy), cx + stemWidth / 2, Math.max(stemStart, cy))
  }
  let markIndex = 0
  const bars = rows.map((bar, index) => {
    finite(bar.row, 'bar row')
    const width = widths[index]
    if (width === 0) return { ...bar, rect: null }
    const mark = marks.bars[markIndex++]
    if (!mark || (mark.width === 0 && width > 0)) invalid('SVG collapsed bar')
    const rect = { x: mark.x, y: mark.y, width, height: barHeight, fill: mark.color }
    svgLengths(rect.x, rect.y, width, barHeight)
    include(rect.x, rect.y, rect.x + width, rect.y + barHeight)
    return { ...bar, rect }
  })
  if (disk) {
    svgLengths(cx, cy, disk.r)
    include(cx - disk.r, cy - disk.r, cx + disk.r, cy + disk.r)
  }
  let ring: Ring | null = null
  if (radius !== null && ringFraction !== null && ringFraction > 0 && ringWidth !== null && ringWidth > 0) {
    const outer = radius + ringWidth
    svgNumber(ringWidth)
    svgSpan(radius, outer)
    include(cx - outer, cy - outer, cx + outer, cy + outer)
    if (ringFraction === 1) {
      const r = radius + ringWidth / 2
      svgLengths(cx, cy, r, ringWidth)
      ring = { kind: 'circle', cx, cy, r, width: ringWidth }
    } else {
      const start = polar(cx, cy, outer, -90)
      const end = polar(cx, cy, outer, marks.endAngle)
      if ((svgNumber(start.x) === svgNumber(end.x) && svgNumber(start.y) === svgNumber(end.y)) ||
          (svgNumber(start.x * sx + tx) === svgNumber(end.x * sx + tx) &&
           svgNumber(start.y * sy + ty) === svgNumber(end.y * sy + ty))) invalid('SVG collapsed arc')
      const d = annularPath(cx, cy, outer, radius, -90, marks.endAngle)
      d.match(/-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/gi)?.forEach(value => svgNumber(Number(value)))
      ring = { kind: 'arc', d }
    }
  }

  if (!clipToFrame) {
    const { padding } = layout
    const padX = bounds.right === bounds.x ? Math.max(.5, padding) : padding
    const padY = bounds.bottom === bounds.y ? Math.max(.5, padding) : padding
    bounds.x -= padX
    bounds.y -= padY
    bounds.right += padX
    bounds.bottom += padY
  }
  svgSpan(bounds.x, bounds.right)
  svgSpan(bounds.y, bounds.bottom)
  const box = { x: bounds.x, y: bounds.y, width: bounds.right - bounds.x, height: bounds.bottom - bounds.y }
  svgLengths(box.x, box.y, box.width, box.height)
  return {
    inputKind: kind, state: record || proxy ? 'ready' : 'unknown-record', recordId: record?.id ?? null,
    label: record?.label ?? null,
    seriesState: proxy ? 'display-proxy' : !record?.series ? 'unknown' : rows.length ? 'known' : 'empty',
    rowCount: proxy || record?.series ? rows.length : null,
    bars, radius, darkness, ringFraction, ringWidth, center, stem, disk, ring,
    bounds: box, viewBox: [box.x, box.y, box.width, box.height].join(' '), style, clipToFrame, transform,
  }
}

/** Copy only record, options and common presentation fields before validating the complete glyph. */
export function copeRecordWithRecord(template: CopeRecordData, record: CopeRecord | null, options: CopeRecordOptions): CopeRecordRawData {
  const scale = readOptions(options)
  const snapshot: CopeRecordRawData = {
    inputKind: 'record', record: readRecord(record, scale), options: scale, display: null,
    presentation: readPresentation(template.presentation),
  }
  copeRecordGeometry(snapshot)
  return snapshot
}

/** Derive the current day divided by the preceding calendar day, leaving missing ratios null. */
export function copeRecordFromDailyAqi(input: CopeDailyAqiRecord): CopeRecord {
  object(input, 'daily AQI record')
  if (!Array.isArray(input.dailyAqi)) invalid('daily AQI series')
  const { id, label, relativeToTarget, relativeToLocation, distance, dailyAqi } = input
  const series: NonNullable<CopeRecord['series']>[number][] = []
  let previous: { epochDay: number; value: number | null } | undefined
  for (const row of dailyAqi) {
    object(row, 'daily AQI row')
    const { time } = row
    const value = nullable(row.value, 'daily AQI value', 0)
    if (typeof time !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(time)) invalid('daily AQI date')
    const epochDay = Date.parse(time) / 86_400_000
    if (!Number.isInteger(epochDay) || new Date(epochDay * 86_400_000).toISOString().slice(0, 10) !== time ||
        (previous && epochDay <= previous.epochDay)) invalid('daily AQI date order or calendar date')
    if (previous) {
      const denominator = previous.value
      const ratio = value !== null && denominator !== null && denominator > 0 && epochDay === previous.epochDay + 1
        ? finite(value / denominator, 'daily AQI ratio', 0) : null
      series.push({ time, value: ratio })
    }
    previous = { epochDay, value }
  }
  return { id, ...(label === undefined ? {} : { label }), relativeToTarget, relativeToLocation, distance, series }
}
