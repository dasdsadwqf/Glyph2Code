type Pair = readonly [number, number]
type Rgb = readonly [number, number, number]
type Transform = readonly [sx: number, sy: number, tx: number, ty: number]
type ScalarMatrix = readonly (readonly (number | null)[])[]

interface NormalizedField {
  cycleTurns: readonly number[]
  arclengthFractions: readonly number[]
  /** Matrix order is [cycle position][centerline position]. */
  normalizedVortexStrength: ScalarMatrix
}

export type AorticVortexRecord = {
  id: string
  kind?: 'lambda2'
  times: readonly number[] | null
  period: number | null
  arclengths: readonly number[] | null
  length: number | null
  lambda2: ScalarMatrix | null
  alpha: number | null
} | {
  id: string
  kind: 'normalized'
  cycleTurns: readonly number[] | null
  arclengthFractions: readonly number[] | null
  normalizedVortexStrength: ScalarMatrix | null
}

export interface AorticVortexDisplay extends NormalizedField {
  id: string
}

export interface AorticVortexOptions {
  /** Sampling coordinate between nodes. Their projected radii always follow sqrt(s). */
  radialInterpolation: 'radius' | 'arclength'
}

export interface AorticVortexLayout {
  frame: Pair
  center: Pair
  radius: number
  /** Canvas pixels per layout unit. Each raster dimension rounds up independently. */
  rasterResolution: number
}

interface Stroke {
  color: string
  width: number
  opacity?: number
}

interface GuideStyle extends Stroke {
  count: number
  phaseTurns: number
  innerRadiusFraction: number
  outerRadiusFraction: number
}

interface Segment {
  from: Pair
  to: Pair
}

interface BackgroundStop {
  offset: number
  color: string
}

interface GridAnnotation {
  value: number
  baseline: Pair
  size: number
  haloRadius: number
  ink: number
  /** Baseline, glyph scale and spacing in native cells. Stroke and halo use a 20 px em. */
  optical?: { baseline: Pair; em: Pair; advance: number; halo: number; stroke: number; typeface?: 'computer-modern' }
}

interface GuideInk {
  width: number
  softness: number
  tone: number
}

export interface AorticVortexStyle {
  palette: readonly { value: number; rgb: Rgb }[]
  unknownFill: Rgb
  /** A solid color or a vertical gradient over the whole output frame. */
  background: string | { stops: readonly BackgroundStop[] }
  guides?: GuideStyle
  border?: Stroke
}

export interface AorticVortexSourceViewport {
  frame: Pair
  transform: Transform
  clipToFrame: true
  /** Context marks in crop coordinates, drawn over the transformed plot. */
  lines?: readonly (Segment & Stroke)[]
  /** Publication color and background transitions, [radius offset, width] in layout pixels. */
  rim?: { colorEdge: Pair; backgroundEdge: Pair }
  /** Printed layout number in crop coordinates. It is independent of the scalar field. */
  label?: GridAnnotation
  /** Guide footprint before raster sampling, in layout pixels. */
  guideInk?: GuideInk
  /** Registered native cell scale and origin in publication crop coordinates. */
  publicationSampling?: { x: Pair; y: Pair }
}

export interface AorticVortexData {
  inputKind: 'record' | 'display-proxy'
  record: AorticVortexRecord | null
  display: AorticVortexDisplay | null
  options: AorticVortexOptions
  layout: AorticVortexLayout
  style: AorticVortexStyle
  sourceViewport: AorticVortexSourceViewport | null
}

interface Bounds { x: number; y: number; width: number; height: number }

export interface AorticVortexGeometry {
  inputKind: AorticVortexData['inputKind']
  state: 'ready' | 'partial' | 'unknown' | 'zero'
  recordId: string | null
  displayId: string | null
  record: AorticVortexRecord | null
  field: (NormalizedField & { radialCoordinates: readonly number[] }) | null
  options: AorticVortexOptions
  layout: AorticVortexLayout
  style: AorticVortexStyle
  bounds: Bounds
  viewBox: string
  rasterFrame: Bounds
  transform: Transform | null
  clipToFrame: boolean
  guides: Segment[]
  sourceLines: readonly (Segment & Stroke)[]
  sourceRim: AorticVortexSourceViewport['rim']
  sourceLabel: AorticVortexSourceViewport['label']
  sourceGuideInk: AorticVortexSourceViewport['guideInk']
  sourcePublicationSampling: AorticVortexSourceViewport['publicationSampling']
}

// Stay within the SVG length and Chromium float extent limits used by adjacent glyphs.
const MAX_SVG_LENGTH = 33_554_428
const MIN_SVG_SIZE = 2 ** -20
const MAX_CANVAS_SIDE = 16_384
const MAX_CANVAS_PIXELS = 16_777_216
const TURN = 2 * Math.PI

const rawStyle: AorticVortexStyle = {
  palette: [{ value: 0, rgb: [29, 39, 87] }, { value: 0.5, rgb: [32, 169, 158] }, { value: 1, rgb: [255, 221, 87] }],
  unknownFill: [172, 174, 186],
  background: '#ffffff',
}

function requireValue(condition: unknown, field: string): asserts condition {
  if (!condition) throw new TypeError(`Invalid aortic vortex ${field}`)
}

const finite = Number.isFinite
const positive = (value: number) => finite(value) && value > 0
const unit = (value: number) => finite(value) && value >= 0 && value <= 1
const svgLength = (value: number) => finite(value) && Math.abs(value) <= MAX_SVG_LENGTH &&
  (value === 0 || Math.fround(value) !== 0)
const svgSize = (value: number) => svgLength(value) && Math.fround(value) > MIN_SVG_SIZE
const channel = (value: number) => Number.isInteger(value) && value >= 0 && value <= 255

function hasSvgExtent(length: number, offset: number) {
  const end = offset + length
  return svgSize(length) && svgLength(offset) && svgLength(end) &&
    svgSize(Math.fround(end) - Math.fround(offset))
}

function tuple<T extends readonly number[]>(values: T, count: number, check: (value: number) => boolean, field: string): T {
  requireValue(Array.isArray(values) && values.length === count && Array.from(values).every(check), field)
  return Array.from(values) as unknown as T
}

function id(value: string) {
  requireValue(typeof value === 'string' && value.trim().length > 0, 'id')
  return value
}

function color(value: string, field: string) {
  requireValue(typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value), field)
  return value
}

function coordinates(values: readonly number[], check: (value: number) => boolean, field: string): number[] {
  requireValue(Array.isArray(values) && values.length > 0, field)
  return Array.from(values, (value, index) => {
    requireValue(check(value) && (index === 0 || value > values[index - 1]), field)
    return value
  })
}

function matrix(values: ScalarMatrix, rowCount: number | undefined, columnCount: number | undefined,
  check: (value: number) => boolean, field: string): ScalarMatrix {
  requireValue(Array.isArray(values) && values.length > 0 &&
    (rowCount === undefined || values.length === rowCount), field + ' row count')
  const width = columnCount ?? values[0]?.length
  requireValue(Number.isInteger(width) && width! > 0, field + ' column count')
  return Array.from(values, row => {
    requireValue(Array.isArray(row) && row.length === width, field + ' column count')
    return Array.from(row, value => {
      requireValue(value === null || check(value), field + ' scalar')
      return value
    })
  })
}

const cycleTurn = (value: number) => unit(value) && value < 1
const axisValue = (value: number) => finite(value) && value >= 0

function copyRecord(record: AorticVortexRecord): AorticVortexRecord {
  requireValue(record && typeof record === 'object', 'record')
  const recordId = id(record.id)
  if (record.kind === 'normalized') {
    const cycleTurns = record.cycleTurns === null ? null : coordinates(record.cycleTurns, cycleTurn, 'cycle turns')
    const arclengthFractions = record.arclengthFractions === null
      ? null : coordinates(record.arclengthFractions, unit, 'arclength fractions')
    const normalizedVortexStrength = record.normalizedVortexStrength === null ? null
      : matrix(record.normalizedVortexStrength, cycleTurns?.length, arclengthFractions?.length, unit, 'strength matrix')
    return { id: recordId, kind: 'normalized', cycleTurns, arclengthFractions, normalizedVortexStrength }
  }
  const { kind, period, length, alpha } = record
  requireValue(kind === undefined || kind === 'lambda2', 'record kind')
  requireValue(period === null || positive(period), 'period')
  requireValue(length === null || positive(length), 'length')
  requireValue(alpha === null || finite(alpha) && alpha < 0, 'alpha')
  const times = record.times === null ? null
    : coordinates(record.times, value => axisValue(value) && (period === null || value < period), 'times')
  const arclengths = record.arclengths === null ? null
    : coordinates(record.arclengths, value => axisValue(value) && (length === null || value <= length), 'arclengths')
  const lambda2 = record.lambda2 === null ? null : matrix(record.lambda2, times?.length, arclengths?.length, finite, 'lambda2 matrix')
  return { id: recordId, ...kind && { kind }, times, period, arclengths, length, lambda2, alpha }
}

function normalizedAxis(values: readonly number[], scale: number, check: (value: number) => boolean, field: string) {
  const normalized = values.map(value => value / scale)
  return coordinates(normalized, check, field).map((value, index) => {
    requireValue(value > 0 || values[index] === 0, field + ' representable coordinate')
    return value
  })
}

function recordField(record: AorticVortexRecord | null): NormalizedField | null {
  if (!record) return null
  if (record.kind === 'normalized') {
    const { cycleTurns, arclengthFractions, normalizedVortexStrength } = record
    return cycleTurns && arclengthFractions && normalizedVortexStrength
      ? { cycleTurns, arclengthFractions, normalizedVortexStrength } : null
  }
  const { times, period, arclengths, length, lambda2, alpha } = record
  const cycleTurns = times && period !== null ? normalizedAxis(times, period, cycleTurn, 'normalized times') : null
  const arclengthFractions = arclengths && length !== null
    ? normalizedAxis(arclengths, length, unit, 'normalized arclengths') : null
  if (!cycleTurns || !arclengthFractions || !lambda2 || alpha === null) return null
  const normalize = (value: number | null) => {
    if (value === null) return null
    if (value >= 0) return 0
    // Select clipped values before division, which could otherwise overflow.
    if (value <= alpha) return 1
    const normalized = value / alpha
    requireValue(normalized > 0, 'lambda2 representable strength')
    return normalized
  }
  return { cycleTurns, arclengthFractions, normalizedVortexStrength: lambda2.map(row => row.map(normalize)) }
}

function displayField(display: AorticVortexDisplay | null): NormalizedField {
  requireValue(display, 'display input')
  const cycleTurns = coordinates(display.cycleTurns, cycleTurn, 'display cycle turns')
  const arclengthFractions = coordinates(display.arclengthFractions, unit, 'display arclength fractions')
  const normalizedVortexStrength = matrix(
    display.normalizedVortexStrength, cycleTurns.length, arclengthFractions.length, unit, 'display strength matrix',
  )
  return { cycleTurns, arclengthFractions, normalizedVortexStrength }
}

function copyOptions(options: AorticVortexOptions): AorticVortexOptions {
  requireValue(options && (options.radialInterpolation === 'radius' || options.radialInterpolation === 'arclength'),
    'radialInterpolation')
  return { radialInterpolation: options.radialInterpolation }
}

function rasterFrame([width, height]: Pair, resolution: number): Bounds {
  const rasterWidth = Math.ceil(width * resolution)
  const rasterHeight = Math.ceil(height * resolution)
  requireValue(rasterWidth >= 1 && rasterWidth <= MAX_CANVAS_SIDE && rasterHeight >= 1 &&
    rasterHeight <= MAX_CANVAS_SIDE && rasterWidth * rasterHeight <= MAX_CANVAS_PIXELS, 'Canvas dimensions')
  return { x: 0, y: 0, width: rasterWidth, height: rasterHeight }
}

function nearestPixelOffset(center: number, size: number, pixels: number) {
  const step = size / pixels
  const index = Math.max(0, Math.min(pixels - 1, Math.floor(center / step)))
  return (index + 0.5) * step - center
}

function copyLayout(layout: AorticVortexLayout): AorticVortexLayout {
  requireValue(layout && svgSize(layout.radius), 'layout radius')
  const frame = tuple(layout.frame, 2, svgSize, 'layout frame')
  const center = tuple(layout.center, 2, svgLength, 'layout center')
  const { radius, rasterResolution } = layout
  requireValue(center.every(value => hasSvgExtent(radius * 2, value - radius)), 'layout radius extent')
  requireValue(positive(rasterResolution), 'rasterResolution')
  const raster = rasterFrame(frame, rasterResolution)
  requireValue(Math.hypot(
    nearestPixelOffset(center[0], frame[0], raster.width), nearestPixelOffset(center[1], frame[1], raster.height),
  ) <= radius, 'Canvas radius coverage')
  return { frame, center, radius, rasterResolution }
}

function copyStroke(stroke: Stroke, field: string): Stroke {
  requireValue(stroke && svgSize(stroke.width), field + ' width')
  requireValue(stroke.opacity === undefined || unit(stroke.opacity), field + ' opacity')
  return { color: color(stroke.color, field + ' color'), width: stroke.width,
    ...stroke.opacity !== undefined && { opacity: stroke.opacity } }
}

function copyGuideStyle(guides: GuideStyle): GuideStyle {
  requireValue(guides && Number.isSafeInteger(guides.count) && guides.count >= 0 && guides.count <= 4096, 'guide count')
  const { count, phaseTurns, innerRadiusFraction, outerRadiusFraction } = guides
  requireValue(finite(phaseTurns) && unit(innerRadiusFraction) && unit(outerRadiusFraction) &&
    outerRadiusFraction > innerRadiusFraction, 'guide positions')
  return { ...copyStroke(guides, 'guide'), count, phaseTurns, innerRadiusFraction, outerRadiusFraction }
}

function copyStyle(style: AorticVortexStyle): AorticVortexStyle {
  requireValue(style && Array.isArray(style.palette) && style.palette.length >= 2, 'palette')
  const palette = Array.from(style.palette, (anchor, i) => {
    requireValue(anchor && unit(anchor.value) && (i === 0 || anchor.value > style.palette[i - 1].value), 'palette value')
    return { value: anchor.value, rgb: tuple(anchor.rgb, 3, channel, 'palette RGB') }
  })
  requireValue(palette[0].value === 0 && palette[palette.length - 1].value === 1, 'palette endpoints')
  const unknownFill = tuple(style.unknownFill, 3, channel, 'unknownFill RGB')
  requireValue(unknownFill.some((value, i) => value !== palette[0].rgb[i]), 'unknownFill must differ from zero')
  const background = copyBackground(style.background)
  return {
    palette, unknownFill, background,
    ...style.guides !== undefined && { guides: copyGuideStyle(style.guides) },
    ...style.border !== undefined && { border: copyStroke(style.border, 'border') },
  }
}

function copyBackground(background: AorticVortexStyle['background']): AorticVortexStyle['background'] {
  if (typeof background === 'string') return color(background, 'background')
  requireValue(background && Array.isArray(background.stops) && background.stops.length >= 2, 'background stops')
  const stops = Array.from(background.stops, (stop, i) => {
    requireValue(stop && unit(stop.offset) && (i === 0 || stop.offset > background.stops[i - 1].offset),
      'background stop offset')
    return { offset: stop.offset, color: color(stop.color, 'background stop color') }
  })
  return { stops }
}

function copyViewport(viewport: AorticVortexSourceViewport, layout: AorticVortexLayout): AorticVortexSourceViewport {
  requireValue(viewport?.clipToFrame === true, 'source viewport clip')
  const frame = tuple(viewport.frame, 2, svgSize, 'source frame')
  const transform = tuple(viewport.transform, 4, svgLength, 'source transform')
  const [sx, sy, tx, ty] = transform
  requireValue(positive(sx) && positive(sy) && hasSvgExtent(layout.frame[0] * sx, tx) &&
    hasSvgExtent(layout.frame[1] * sy, ty), 'source viewport extent')
  const { center, radius } = layout
  requireValue(hasSvgExtent(2 * radius * sx, (center[0] - radius) * sx + tx) &&
    hasSvgExtent(2 * radius * sy, (center[1] - radius) * sy + ty), 'source disk extent')
  const result: AorticVortexSourceViewport = { frame, transform, clipToFrame: true }
  if (viewport.rim !== undefined) {
    const colorEdge = tuple(viewport.rim.colorEdge, 2, svgLength, 'publication rim color edge')
    const backgroundEdge = tuple(viewport.rim.backgroundEdge, 2, svgLength, 'publication rim background edge')
    requireValue(colorEdge[1] > 0 && backgroundEdge[1] > 0, 'positive publication rim transition width')
    result.rim = { colorEdge, backgroundEdge }
  }
  if (viewport.label !== undefined) {
    const { value, baseline, size, haloRadius, ink, optical } = viewport.label
    requireValue(Number.isSafeInteger(value) && value > 0 && svgSize(size) &&
      svgLength(haloRadius) && haloRadius >= 0 && Number.isInteger(ink) && ink >= 0 && ink <= 255,
      'source grid label')
    result.label = { value, baseline: tuple(baseline, 2, svgLength, 'source grid label baseline'), size, haloRadius, ink }
    if (optical !== undefined) {
      requireValue(viewport.publicationSampling, 'optical label requires publication sampling')
      const { advance, halo, stroke, typeface } = optical
      requireValue(svgSize(advance) && svgLength(halo) && halo >= 0 && svgLength(stroke), 'source optical label style')
      requireValue(typeface === undefined || typeface === 'computer-modern', 'source optical label typeface')
      result.label.optical = {
        baseline: tuple(optical.baseline, 2, svgLength, 'source optical label baseline'),
        em: tuple(optical.em, 2, svgSize, 'source optical label em'),
        advance, halo, stroke,
        ...(typeface ? { typeface } : {}),
      }
    }
  }
  if (viewport.guideInk !== undefined) {
    const { width, softness, tone } = viewport.guideInk
    requireValue(svgSize(width) && svgSize(softness) && Number.isInteger(tone) && tone >= 0 && tone <= 255,
      'publication guide ink')
    result.guideInk = { width, softness, tone }
  }
  if (viewport.publicationSampling !== undefined) {
    const axis = (coordinate: Pair) => {
      const values = tuple(coordinate, 2, svgLength, 'publication sampling axis')
      requireValue(svgSize(values[0]), 'publication sampling scale')
      return values
    }
    requireValue(frame.every(Number.isSafeInteger) && layout.frame.every(Number.isSafeInteger) &&
      layout.rasterResolution === 1, 'publication sampling requires integer native and output frames')
    rasterFrame(frame, 1)
    result.publicationSampling = { x: axis(viewport.publicationSampling.x), y: axis(viewport.publicationSampling.y) }
  }
  if (viewport.lines === undefined) return result
  requireValue(Array.isArray(viewport.lines), 'source lines')
  const lines = Array.from(viewport.lines, (line: Segment & Stroke) => {
    const stroke = copyStroke(line, 'source line')
    const from = tuple(line.from, 2, svgLength, 'source line start')
    const to = tuple(line.to, 2, svgLength, 'source line end')
    requireValue(from.some((value, i) => Math.fround(value) !== Math.fround(to[i])), 'source line extent')
    return { ...stroke, from, to }
  })
  return { ...result, lines }
}

/** Bind a caller record with whitelisted controls. Source display defaults have separate styling. */
export function aorticVortexWithRecord(
  template: AorticVortexData, record: AorticVortexRecord | null, options = template.options,
  layout = template.layout, style = template.inputKind === 'record' ? template.style : rawStyle,
): AorticVortexData {
  return {
    inputKind: 'record', record: record === null ? null : copyRecord(record), display: null,
    options: copyOptions(options), layout: copyLayout(layout), style: copyStyle(style), sourceViewport: null,
  }
}

const wrapTurn = (turn: number) => {
  const remainder = turn % 1
  return remainder < 0 ? remainder + 1 : remainder
}

function pointAtRadius(layout: AorticVortexLayout, turn: number, fraction: number): Pair {
  const [cx, cy] = layout.center
  const radius = layout.radius * fraction
  if (turn === 0) return [cx, cy - radius]
  if (turn === 0.25) return [cx + radius, cy]
  if (turn === 0.5) return [cx, cy + radius]
  if (turn === 0.75) return [cx - radius, cy]
  const angle = TURN * turn
  return [cx + radius * Math.sin(angle), cy - radius * Math.cos(angle)]
}

export function aorticVortexPoint(geometry: AorticVortexGeometry, cycle: number, arclength: number): Pair {
  requireValue(finite(cycle) && unit(arclength), 'polar coordinate')
  return pointAtRadius(geometry.layout, wrapTurn(cycle), Math.sqrt(arclength))
}

function guidesFor(layout: AorticVortexLayout, guides: GuideStyle | undefined): Segment[] {
  if (!guides) return []
  const { count, phaseTurns, innerRadiusFraction, outerRadiusFraction } = guides
  const phase = wrapTurn(phaseTurns)
  return Array.from({ length: count }, (_, i) => {
    const turn = wrapTurn(phase + i / count)
    return { from: pointAtRadius(layout, turn, innerRadiusFraction), to: pointAtRadius(layout, turn, outerRadiusFraction) }
  })
}

function fieldState(field: NormalizedField | null): AorticVortexGeometry['state'] {
  if (!field) return 'unknown'
  let known = false
  let missing = false
  let nonzero = false
  for (const row of field.normalizedVortexStrength) {
    for (const value of row) {
      if (value === null) missing = true
      else {
        known = true
        if (value > 0) nonzero = true
      }
    }
  }
  if (!known) return 'unknown'
  if (missing) return 'partial'
  return nonzero ? 'ready' : 'zero'
}

export function aorticVortexGeometry(data: AorticVortexData): AorticVortexGeometry {
  requireValue(data && (data.inputKind === 'record' || data.inputKind === 'display-proxy'), 'inputKind')
  const { inputKind } = data
  requireValue(inputKind === 'record' ? data.display === null && data.sourceViewport === null : data.record === null,
    'record or display-proxy binding')
  const options = copyOptions(data.options)
  const layout = copyLayout(data.layout)
  const style = copyStyle(data.style)
  const sourceViewport = data.sourceViewport === null ? null : copyViewport(data.sourceViewport, layout)
  requireValue(!sourceViewport?.guideInk || style.guides, 'publication guide ink needs guide geometry')
  const record = data.record === null ? null : copyRecord(data.record)
  const scalars = inputKind === 'record' ? recordField(record) : displayField(data.display)
  const field = scalars && {
    ...scalars,
    radialCoordinates: options.radialInterpolation === 'arclength' ? scalars.arclengthFractions
      : coordinates(scalars.arclengthFractions.map(Math.sqrt), unit, 'representable radii'),
  }
  const [width, height] = sourceViewport?.frame ?? layout.frame
  return {
    inputKind, state: fieldState(field), recordId: record?.id ?? null,
    displayId: data.display ? id(data.display.id) : null, record, field, options, layout, style,
    bounds: { x: 0, y: 0, width, height }, viewBox: `0 0 ${width} ${height}`,
    rasterFrame: rasterFrame(layout.frame, layout.rasterResolution),
    transform: sourceViewport?.transform ?? null, clipToFrame: sourceViewport !== null,
    guides: guidesFor(layout, style.guides), sourceLines: sourceViewport?.lines ?? [],
    sourceRim: sourceViewport?.rim, sourceLabel: sourceViewport?.label, sourceGuideInk: sourceViewport?.guideInk,
    sourcePublicationSampling: sourceViewport?.publicationSampling,
  }
}

function firstAtOrAbove(values: readonly number[], query: number) {
  let low = 0
  let high = values.length
  while (low < high) {
    const mid = low + Math.floor((high - low) / 2)
    if (values[mid] < query) low = mid + 1
    else high = mid
  }
  return low
}

function blend(a: number | null, b: number | null, weight: number) {
  return a === null || b === null ? null : a + (b - a) * weight
}

function sampleField(field: AorticVortexGeometry['field'], turn: number, radial: number): number | null {
  if (!field) return null
  const { cycleTurns, radialCoordinates, normalizedVortexStrength } = field
  const lastRadial = radialCoordinates.length - 1
  const upperRadial = firstAtOrAbove(radialCoordinates, radial)
  const column = Math.min(upperRadial, lastRadial)
  const interpolateRadial = upperRadial > 0 && upperRadial <= lastRadial && radial !== radialCoordinates[column]
  const radialWeight = interpolateRadial
    ? (radial - radialCoordinates[column - 1]) / (radialCoordinates[column] - radialCoordinates[column - 1]) : 0
  const sampleRow = (index: number) => {
    const row = normalizedVortexStrength[index]
    return interpolateRadial ? blend(row[column - 1], row[column], radialWeight) : row[column]
  }
  const upperTurn = firstAtOrAbove(cycleTurns, turn)
  const lastTurn = cycleTurns.length - 1
  if (lastTurn === 0) return sampleRow(0)
  if (turn === cycleTurns[upperTurn]) return sampleRow(upperTurn)
  if (upperTurn === 0 || upperTurn > lastTurn) {
    const seam = 1 - cycleTurns[lastTurn]
    const elapsed = upperTurn === 0 ? seam + turn : turn - cycleTurns[lastTurn]
    return blend(sampleRow(lastTurn), sampleRow(0), elapsed / (seam + cycleTurns[0]))
  }
  const start = cycleTurns[upperTurn - 1]
  return blend(sampleRow(upperTurn - 1), sampleRow(upperTurn), (turn - start) / (cycleTurns[upperTurn] - start))
}

/** Interpolate wrapped cycle turns and clamp between the innermost and outermost samples. */
export function sampleAorticVortex(geometry: AorticVortexGeometry, cycle: number, arclength: number) {
  requireValue(finite(cycle) && unit(arclength), 'scalar query coordinates')
  const radial = geometry.options.radialInterpolation === 'radius' ? Math.sqrt(arclength) : arclength
  return sampleField(geometry.field, wrapTurn(cycle), radial)
}

function projectedNode(
  field: NonNullable<AorticVortexGeometry['field']>, layout: AorticVortexLayout,
  turn: number, radial: number, x: number, y: number,
) {
  const { cycleTurns, radialCoordinates, arclengthFractions, normalizedVortexStrength } = field
  const rowCount = cycleTurns.length
  const upperRow = firstAtOrAbove(cycleTurns, turn)
  const upperColumn = Math.min(radialCoordinates.length - 1, firstAtOrAbove(radialCoordinates, radial))
  const rows = [(upperRow + rowCount - 1) % rowCount, upperRow % rowCount]
  const columns = [Math.max(0, upperColumn - 1), upperColumn]
  let match: number | null | undefined
  for (const row of rows) {
    for (const column of columns) {
      const [px, py] = pointAtRadius(layout, cycleTurns[row], Math.sqrt(arclengthFractions[column]))
      if (px !== x || py !== y) continue
      const value = normalizedVortexStrength[row][column]
      if (match !== undefined && match !== value) return null
      match = value
    }
  }
  return match ?? null
}

/** Canvas convention: undefined is outside the disk and null is missing data inside it. */
export function sampleAorticVortexPixel(geometry: AorticVortexGeometry, x: number, y: number) {
  const { center, radius } = geometry.layout
  const dx = x - center[0]
  const dy = y - center[1]
  const radialFraction = Math.hypot(dx, dy) / radius
  if (radialFraction > 1) return undefined
  // A Cartesian position at the center has no angle. Sample the 12 o'clock ray.
  const atCenter = dx === 0 && dy === 0
  const turn = atCenter ? 0 : wrapTurn(Math.atan2(dx, -dy) / TURN)
  const radial = geometry.options.radialInterpolation === 'radius' ? radialFraction : radialFraction ** 2
  const value = sampleField(geometry.field, turn, radial)
  // Inverting the projection can move an exact node by a rounding error.
  // A match requires the original Cartesian coordinates to agree exactly.
  if (value === null && geometry.state === 'partial' && geometry.field && !atCenter) {
    return projectedNode(geometry.field, geometry.layout, turn, radial, x, y)
  }
  return value
}

/** Sample a Cartesian point in local layout coordinates. */
export function sampleAorticVortexAt(geometry: AorticVortexGeometry, x: number, y: number) {
  requireValue(finite(x) && finite(y), 'Cartesian coordinates')
  return sampleAorticVortexPixel(geometry, x, y) ?? null
}
