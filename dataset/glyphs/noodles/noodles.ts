type Point = [number, number]
type State = 'ready' | 'empty' | 'unknown' | 'zero' | 'unknown-scale'

export interface NoodlesRecord {
  id: string
  values: (number | null)[] | null
}

export interface NoodlesOptions {
  globalMaxDeviation: number | null
  rankShadeDivisor: number | null
  outerRankLimit: number | null
}

export interface NoodlesLayout {
  /** Canvas size in SVG pixels, with each side at least 1. */
  frame: Point
  center: Point
  spacing: number
}

export interface NoodlesStyle {
  background: string
  lowColor: string
  highColor: string
}

interface Disc {
  rank: number | null
  rx: number
  ry: number
  fill: string
}

interface StageDot {
  center: Point
  semiAxes: Point
  fill: string
  transitionWidthPx?: number
}

type StageConnector =
  | { id: number; kind: 'arrow'; trunk: [Point, Point]; head: [Point, Point, Point]; strokeWidth: number; fill: string }
  | { id: number; kind: 'ellipsis'; dots: [StageDot, StageDot, StageDot] }

type ResolvedStageConnector = Exclude<StageConnector, { kind: 'ellipsis' }>
  | { id: number; kind: 'ellipsis'; dots: (StageDot & { solidUntil?: number })[] }

export interface NoodlesStagePresentation {
  rim: { center: Point; semiAxes: Point; transitionWidthPx: number }
  connectors: StageConnector[]
}

export interface NoodlesDisplay {
  id: string
  reportedMemberCount: number
  observedStageCutoff: number | null
  rankRadiiXY: (Point | null)[]
  layersLargestFirst: Disc[]
  /** Optional measured presentation for cited construction stages. */
  stagePresentation?: NoodlesStagePresentation
}

export interface NoodlesSourceViewport {
  /** Cropped view in SVG pixels, with each side at least 1. */
  frame: Point
  transform: [sx: number, sy: number, tx: number, ty: number]
  clipToFrame: true
}

export interface NoodlesData {
  inputKind: 'record' | 'display-proxy'
  record: NoodlesRecord | null
  options: NoodlesOptions | null
  display: NoodlesDisplay | null
  layout: NoodlesLayout
  style: NoodlesStyle
  sourceViewport: NoodlesSourceViewport | null
}

export interface NoodlesGeometry {
  frame: Point
  layoutFrame: Point
  viewBox: string
  transform: string | null
  style: NoodlesStyle
  frameBackground: string
  layers: (Disc & { cx: number; cy: number })[]
  sourceStage?: {
    rim: Disc & { cx: number; cy: number; solidUntil: number }
    connectors: ResolvedStageConnector[]
  }
  inputKind: NoodlesData['inputKind']
  state: State
  recordId: string | null
  displayId: string | null
  memberCount: number | null
  knownCount: number | null
  mean: number | null
  /** Raw deviations, radii, and original member indices share ascending rank order. */
  deviations: number[] | null
  radii: number[] | null
  rankedMemberIndices: number[] | null
  rankRadiiXY: (Point | null)[] | null
  observedStageCutoff: number | null
  domainOverflow: boolean | null
  globalMaxDeviation: number | null
  rankShadeDivisor: number | null
  outerRankLimit: number | null
}

const defaultLayout: NoodlesLayout = { frame: [320, 320], center: [160, 160], spacing: 240 }
const defaultStyle: NoodlesStyle = { background: '#ffffff', lowColor: '#0000ff', highColor: '#ffffff' }
const smallestNormal = 2 ** -1022
// Edge clamps SVG length attributes after float32 parsing. Matrix entries use numbers.
const minSvgLength = -33554430
const maxSvgLength = 33554428
const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
const color = (value: unknown): value is string => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)

function invalid(field: string): never {
  throw new Error(`Invalid Noodles ${field}`)
}

function svgNumber(value: number, field: string, nonzero = false) {
  const rounded = Math.fround(value)
  if (!finite(rounded) || (nonzero && rounded === 0)) invalid(`SVG ${field} (outside the browser numeric range)`)
  return rounded
}

function svgLength(value: number, field: string, nonzero = false) {
  const rounded = svgNumber(value, field, nonzero)
  if (rounded < minSvgLength || rounded > maxSvgLength) invalid(`SVG ${field} (outside the browser length range)`)
  return rounded
}

function checkedPair(value: Point, field: string, positive = false): Point {
  if (!Array.isArray(value) || value.length !== 2 || !finite(value[0]) || !finite(value[1])
    || (positive && (value[0] <= 0 || value[1] <= 0))) invalid(field)
  return [value[0], value[1]]
}

function checkedFrame(value: Point, field: string): Point {
  const frame = checkedPair(value, field)
  for (const side of frame) {
    if (side < 1) invalid(`SVG ${field} (expected at least 1 SVG pixel per side)`)
    svgLength(side, field, true)
  }
  return frame
}

function checkedLayout(value: NoodlesLayout): NoodlesLayout {
  if (!value || !finite(value.spacing) || value.spacing < 0) invalid('spacing')
  return { frame: checkedFrame(value.frame, 'frame'), center: checkedPair(value.center, 'center'), spacing: value.spacing }
}

function checkedStyle(value: NoodlesStyle): NoodlesStyle {
  if (!value) invalid('style')
  const { background, lowColor, highColor } = value
  if (background !== 'none' && !color(background)) invalid('background')
  if (!color(lowColor) || !color(highColor)) invalid('rank colors')
  return { background, lowColor, highColor }
}

function checkedId(value: string, field: string) {
  if (typeof value !== 'string' || !value.trim()) invalid(field)
  return value
}

function checkedRecord(record: NoodlesRecord | null): NoodlesRecord | null {
  if (record === null) return null
  if (!record) invalid('record')
  const id = checkedId(record.id, 'record id')
  if (record.values === null) return { id, values: null }
  if (!Array.isArray(record.values)) invalid('record values')
  const values = Array.from(record.values, value => {
    if (value !== null && !finite(value)) invalid('record values')
    return value
  })
  return { id, values }
}

function checkedOptions(options: NoodlesOptions | null, memberCount: number | null): NoodlesOptions {
  if (!options) invalid('options')
  const { globalMaxDeviation, rankShadeDivisor, outerRankLimit } = options
  if (globalMaxDeviation !== null && (!finite(globalMaxDeviation) || globalMaxDeviation < 0)) invalid('globalMaxDeviation')
  if (rankShadeDivisor !== null && (!finite(rankShadeDivisor) || rankShadeDivisor <= 0
    || (memberCount !== null && rankShadeDivisor < memberCount - 1))) invalid('rankShadeDivisor')
  if (outerRankLimit !== null && (!Number.isSafeInteger(outerRankLimit) || outerRankLimit < 0
    || (memberCount !== null && outerRankLimit > memberCount))) invalid('outerRankLimit')
  return { globalMaxDeviation, rankShadeDivisor, outerRankLimit }
}

function checkedViewport(value: NoodlesSourceViewport): NoodlesSourceViewport {
  if (value?.clipToFrame !== true || !Array.isArray(value.transform) || value.transform.length !== 4) invalid('source viewport')
  const [sx, sy, tx, ty] = value.transform
  if (!finite(sx) || !finite(sy) || !finite(tx) || !finite(ty) || sx === 0 || sy === 0) invalid('source transform')
  const frame = checkedFrame(value.frame, 'source viewport frame')
  for (const scale of [sx, sy]) svgNumber(scale, 'source transform scale', true)
  for (const translation of [tx, ty]) svgNumber(translation, 'source transform translation')
  return { frame, transform: [sx, sy, tx, ty], clipToFrame: true }
}

function checkedDisplay(value: NoodlesDisplay | null): NoodlesDisplay {
  if (!value) invalid('display')
  const id = checkedId(value.id, 'display id')
  const { reportedMemberCount, observedStageCutoff } = value
  if (!Number.isSafeInteger(reportedMemberCount) || reportedMemberCount < 1) invalid('reportedMemberCount')
  if (observedStageCutoff !== null && (!Number.isSafeInteger(observedStageCutoff)
    || observedStageCutoff < 0 || observedStageCutoff > reportedMemberCount)) invalid('observedStageCutoff')
  if (!Array.isArray(value.rankRadiiXY) || value.rankRadiiXY.length !== reportedMemberCount) invalid('rankRadiiXY')
  const rankRadiiXY = Array.from(value.rankRadiiXY, radii => radii === null ? null : checkedPair(radii, 'rank radii', true))
  if (!Array.isArray(value.layersLargestFirst)) invalid('display layers')
  let previousRank = reportedMemberCount + 1
  let previousRadii: Point = [Infinity, Infinity]
  let rankedLayers = 0
  const layersLargestFirst = Array.from(value.layersLargestFirst, (disc, index) => {
    if (!disc || !color(disc.fill)) invalid('display layer fill')
    const { rank, rx, ry, fill } = disc
    if (!finite(rx) || !finite(ry) || rx <= 0 || ry <= 0 || rx > previousRadii[0] || ry > previousRadii[1]) invalid('display layer order or radius')
    previousRadii = [rx, ry]
    if (rank === null) {
      if (index !== 0) invalid('display outer envelope order')
    } else {
      if (!Number.isSafeInteger(rank) || rank < 1 || rank >= previousRank) invalid('display rank order')
      if (observedStageCutoff !== null && rank <= reportedMemberCount - observedStageCutoff) invalid('observedStageCutoff')
      const radii = rankRadiiXY[rank - 1]
      if (!radii || radii[0] !== rx || radii[1] !== ry) invalid('display rank radii')
      previousRank = rank
      rankedLayers++
    }
    return { rank, rx, ry, fill }
  })
  if (rankedLayers !== rankRadiiXY.filter(radii => radii !== null).length) invalid('display rank radii')
  return { id, reportedMemberCount, observedStageCutoff, rankRadiiXY, layersLargestFirst }
}

function checkedStage(value: NoodlesStagePresentation, outer: Disc | undefined, viewport: NoodlesSourceViewport | null,
  placeDisc: (disc: Disc, center?: Point) => Disc & { cx: number; cy: number }): NonNullable<NoodlesGeometry['sourceStage']> {
  if (!viewport) invalid('source stage viewport')
  if (!value || !value.rim || !outer || !Array.isArray(value.connectors) || value.connectors.length > 2) {
    invalid('source stage presentation')
  }
  const center = checkedPair(value.rim.center, 'source stage rim center')
  const rimAxes = checkedPair(value.rim.semiAxes, 'source stage rim semi-axes', true)
  const [sx, sy, tx, ty] = viewport.transform.map(Math.fround)
  const fade = ([rx, ry]: Point, width: number) => {
    const projectedRadius = Math.min(rx * Math.abs(sx), ry * Math.abs(sy))
    if (!finite(width) || width <= 0 || width >= projectedRadius * 1.6) invalid('source stage transition width')
    // The measured 10–90% transition spans 80% of the linear opacity ramp.
    const half = width / (1.6 * projectedRadius)
    return { rx: rx * (1 + half), ry: ry * (1 + half), solidUntil: (1 - half) / (1 + half) }
  }
  const { solidUntil, ...axes } = fade(rimAxes, value.rim.transitionWidthPx)
  const rim = {
    ...placeDisc({ ...outer, ...axes }, center),
    solidUntil,
  }
  const point = (value: Point) => {
    const [x, y] = checkedPair(value, 'source stage connector point')
    svgNumber(svgLength(x, 'source stage connector x') * sx + tx, 'projected source stage connector x')
    svgNumber(svgLength(y, 'source stage connector y') * sy + ty, 'projected source stage connector y')
    return [x, y] as Point
  }
  const ids = new Set<number>()
  const connectors = Array.from(value.connectors, (link): ResolvedStageConnector => {
    if (!link || !Number.isSafeInteger(link.id) || link.id < 1 || ids.has(link.id)) invalid('source stage connector id')
    ids.add(link.id)
    if (link.kind === 'arrow') {
      if (!Array.isArray(link.trunk) || link.trunk.length !== 2 || !Array.isArray(link.head) || link.head.length !== 3
        || !color(link.fill) || !finite(link.strokeWidth) || link.strokeWidth <= 0) invalid('source stage arrow')
      const width = svgLength(link.strokeWidth, 'source stage stroke width', true)
      svgNumber(width * Math.max(Math.abs(sx), Math.abs(sy)), 'projected source stage stroke width', true)
      return { id: link.id, kind: 'arrow', fill: link.fill, strokeWidth: link.strokeWidth,
        trunk: [point(link.trunk[0]), point(link.trunk[1])], head: [point(link.head[0]), point(link.head[1]), point(link.head[2])] }
    }
    if (link.kind !== 'ellipsis' || !Array.isArray(link.dots) || link.dots.length !== 3) invalid('source stage ellipsis')
    const dot = (item: StageDot): StageDot & { solidUntil?: number } => {
      if (!item || !color(item.fill)) invalid('source stage ellipsis fill')
      const semiAxes = checkedPair(item.semiAxes, 'source stage ellipsis semi-axes', true)
      const center = point(item.center)
      const feather = item.transitionWidthPx === undefined ? undefined : fade(semiAxes, item.transitionWidthPx)
      const [rx, ry] = feather ? [feather.rx, feather.ry] : semiAxes
      placeDisc({ rank: null, rx, ry, fill: item.fill }, center)
      return { center, semiAxes: [rx, ry], fill: item.fill, ...(feather ? { solidUntil: feather.solidUntil } : {}) }
    }
    return { id: link.id, kind: 'ellipsis', dots: [dot(link.dots[0]), dot(link.dots[1]), dot(link.dots[2])] }
  })
  return { rim, connectors }
}

function compensatedSum(values: number[], origin: number, divisor: number, negatives: number[] = []) {
  let sum = 0, correction = 0, index = 0, negativeIndex = 0
  while (index < values.length || negativeIndex < negatives.length) {
    const takeNegative = negativeIndex < negatives.length && (sum >= 0 || index === values.length)
    const value = takeNegative ? negatives[negativeIndex++] : values[index++]
    const delta = (value - origin) / divisor
    const next = sum + delta
    if (!finite(next)) return NaN
    correction += Math.abs(sum) >= Math.abs(delta) ? (sum - next) + delta : (delta - next) + sum
    sum = next
  }
  return sum + correction
}

function rankedDeviations(values: number[]) {
  let min = values[0], max = values[0]
  for (const value of values) {
    min = Math.min(min, value)
    max = Math.max(max, value)
  }
  // Center nearby same-sign values so a mean between representable inputs keeps its offset.
  const origin = min > 0 && max / 2 <= min ? min : max < 0 && min / 2 >= max ? max : 0
  const unit = Math.max(Math.abs(min), Math.abs(max)) < smallestNormal ? smallestNormal : 1
  let sum = compensatedSum(values, origin, unit)
  // Try opposite signs before division so extreme values can cancel without losing a small residue.
  if (!finite(sum) && origin === 0) {
    sum = compensatedSum(values.filter(value => value >= 0), 0, unit, values.filter(value => value < 0))
  }
  const offset = finite(sum) ? sum / values.length : compensatedSum(values, origin, values.length)
  const meanInUnits = origin / unit + offset
  const mean = meanInUnits * unit
  if (!finite(mean) || (mean === 0 && (meanInUnits !== 0 || (origin === 0 && finite(sum) && sum !== 0)))) {
    invalid('mean (outside the numeric range)')
  }
  const ranked = values.map((value, index) => {
    const deviationInUnits = Math.abs((value - origin) / unit - offset)
    const deviation = deviationInUnits * unit
    if (!finite(deviation) || (deviation === 0 && deviationInUnits !== 0)) invalid('deviation (outside the numeric range)')
    return { deviation, index }
  }).sort((a, b) => a.deviation - b.deviation || a.index - b.index)
  return { mean, deviations: ranked.map(member => member.deviation), rankedMemberIndices: ranked.map(member => member.index) }
}

function binaryParts(value: number): [mantissa: number, exponent: number] {
  const exponent = Math.min(1023, Math.floor(Math.log2(value)))
  const mantissa = value / 2 ** exponent
  return mantissa < 1 ? [mantissa * 2, exponent - 1] : [mantissa, exponent]
}

function scaledRadius(deviation: number, domain: number, spacing: number) {
  if (deviation === 0 || spacing === 0) return 0
  const ratio = deviation / domain
  const halfSpacing = spacing / 2
  const radius = ratio * halfSpacing
  if (ratio >= smallestNormal && halfSpacing >= smallestNormal && finite(radius) && radius > 0) return radius

  // Keep each factor near unity when a finite radius has an overflowing or underflowing intermediate.
  const [d, de] = binaryParts(deviation), [m, me] = binaryParts(domain), [g, ge] = binaryParts(spacing)
  let mantissa = d / m * g, exponent = de - me + ge - 1
  if (mantissa >= 2) { mantissa /= 2; exponent++ }
  if (mantissa < 1) { mantissa *= 2; exponent-- }
  const scaled = exponent === -1075 ? (mantissa / 2) * Number.MIN_VALUE : mantissa * 2 ** exponent
  if (!finite(scaled) || scaled === 0) invalid('radius (outside the numeric range)')
  return scaled
}

function rankColor(style: NoodlesStyle, fraction: number) {
  const low = Number.parseInt(style.lowColor.slice(1), 16), high = Number.parseInt(style.highColor.slice(1), 16)
  const channels = [16, 8, 0].map(shift => {
    const start = (low >> shift) & 255, end = (high >> shift) & 255
    return Math.round(start + (end - start) * fraction).toString(16).padStart(2, '0')
  })
  return `#${channels.join('')}`
}

export function noodlesGeometry(data: NoodlesData): NoodlesGeometry {
  if (!data || (data.inputKind !== 'record' && data.inputKind !== 'display-proxy')) invalid('inputKind')
  const layout = checkedLayout(data.layout), style = checkedStyle(data.style)
  const source = data.inputKind === 'display-proxy'
  if (!source && data.sourceViewport !== null) invalid('record sourceViewport')
  const viewport = data.sourceViewport === null ? null : checkedViewport(data.sourceViewport)
  const frame = viewport?.frame ?? [...layout.frame] as Point
  const project = viewport?.transform
  const [sx, sy, tx, ty] = project ?? [1, 1, 0, 0]
  const [svgSx, svgSy, svgTx, svgTy] = [sx, sy, tx, ty].map(Math.fround)
  if (project) {
    const width = svgNumber(Math.fround(layout.frame[0]) * svgSx, 'source frame extent', true)
    const height = svgNumber(Math.fround(layout.frame[1]) * svgSy, 'source frame extent', true)
    svgNumber(svgTx + width, 'source frame extent')
    svgNumber(svgTy + height, 'source frame extent')
  }
  const snapshot: NoodlesGeometry = {
    frame, layoutFrame: layout.frame, viewBox: `0 0 ${frame[0]} ${frame[1]}`, style, frameBackground: source ? '#ffffff' : style.background,
    transform: project ? `matrix(${sx} 0 0 ${sy} ${tx} ${ty})` : null,
    inputKind: data.inputKind, state: 'unknown', layers: [], recordId: null, displayId: null,
    memberCount: null, knownCount: null, mean: null, deviations: null, radii: null, rankedMemberIndices: null,
    rankRadiiXY: null, observedStageCutoff: null, domainOverflow: null, globalMaxDeviation: null, rankShadeDivisor: null, outerRankLimit: null,
  }
  const placeDisc = (disc: Disc, [cx, cy] = layout.center) => {
    const x = svgLength(cx, 'disc center') * svgSx + svgTx
    const y = svgLength(cy, 'disc center') * svgSy + svgTy
    const rx = svgLength(disc.rx, 'disc radius', disc.rx !== 0) * Math.abs(svgSx)
    const ry = svgLength(disc.ry, 'disc radius', disc.ry !== 0) * Math.abs(svgSy)
    svgNumber(rx, 'projected disc radius', disc.rx !== 0)
    svgNumber(ry, 'projected disc radius', disc.ry !== 0)
    for (const edge of [x - rx, x + rx, y - ry, y + ry]) svgNumber(edge, 'disc extent')
    return { ...disc, cx, cy }
  }

  if (source) {
    if (data.record !== null) invalid('display record')
    if (data.options !== null) invalid('display options')
    const display = checkedDisplay(data.display)
    const presentation = data.display?.stagePresentation
    const sourceStage = presentation === undefined ? undefined : checkedStage(presentation, display.layersLargestFirst[0], viewport, placeDisc)
    return { ...snapshot, displayId: display.id, state: display.layersLargestFirst.length ? 'ready' : 'empty',
      memberCount: display.reportedMemberCount, rankRadiiXY: display.rankRadiiXY, observedStageCutoff: display.observedStageCutoff,
      layers: display.layersLargestFirst.map(disc => placeDisc(disc)), ...(sourceStage ? { sourceStage } : {}) }
  }

  if (data.display !== null) invalid('record display')
  const record = checkedRecord(data.record)
  const values = record?.values ?? null
  const memberCount = values?.length ?? null
  const options = checkedOptions(data.options, memberCount)
  const known = values?.filter((value): value is number => value !== null) ?? []
  const rankShadeDivisor = options.rankShadeDivisor ?? (memberCount === null ? null : Math.max(0, memberCount - 1))
  Object.assign(snapshot, options, { rankShadeDivisor, memberCount, knownCount: known.length, recordId: record?.id ?? null })
  if (memberCount === null || known.length !== memberCount) return snapshot
  if (!memberCount) return { ...snapshot, state: 'empty', deviations: [], radii: [], rankedMemberIndices: [] }

  const ranked = rankedDeviations(known)
  const maxDeviation = ranked.deviations[memberCount - 1]
  const domain = options.globalMaxDeviation
  if (domain === 0 && maxDeviation > 0) invalid('globalMaxDeviation (zero with nonzero deviations)')
  if (domain === null && maxDeviation > 0) return { ...snapshot, ...ranked, state: 'unknown-scale' }
  const radii = ranked.deviations.map(deviation => scaledRadius(deviation, domain ?? 0, layout.spacing))
  const count = options.outerRankLimit ?? memberCount
  const layers = radii.slice(memberCount - count).map((radius, index) => {
    const rank = memberCount - count + index + 1
    const fraction = rankShadeDivisor ? (rank - 1) / rankShadeDivisor : 0
    return placeDisc({ rank, rx: radius, ry: radius, fill: rankColor(style, fraction) })
  }).reverse()
  return { ...snapshot, ...ranked, radii, layers, state: maxDeviation === 0 ? 'zero' : 'ready',
    domainOverflow: domain === null ? null : maxDeviation > domain }
}

export function noodlesWithRecord(template: NoodlesData, record: NoodlesRecord | null, options: NoodlesOptions,
  layout?: NoodlesLayout, style?: NoodlesStyle): NoodlesData {
  const value = checkedRecord(record)
  const retain = template.inputKind === 'record'
  return {
    inputKind: 'record', record: value, options: checkedOptions(options, value?.values?.length ?? null),
    display: null, sourceViewport: null,
    layout: checkedLayout(layout === undefined ? (retain ? template.layout : defaultLayout) : layout),
    style: checkedStyle(style === undefined ? (retain ? template.style : defaultStyle) : style),
  }
}
