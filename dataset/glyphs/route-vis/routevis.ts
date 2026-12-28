import { annularPath, polar } from '../_shared/smartadp.ts'

type Point = readonly [x: number, y: number]
type Frame = readonly [x: number, y: number, width: number, height: number]
type Band = readonly [inner: number, outer: number]
type Mode = 'daily' | 'concentric'

export interface RouteVisRecord {
  id: string
  date?: string
  hourly: readonly { hour: number; meanDistance: number | null }[]
  stageCounts: readonly (number | null)[]
  abnormalScore: number | null
}

export interface RouteVisOptions {
  distanceMax: number
  stageCountMax: number
  scoreDomain: readonly [number, number]
}

export interface RouteVisPresentation {
  frame: Frame
  mode: Mode
  layout: {
    center: Point
    scoreRadius: number
    sectorMaxRadius: number
    sectorGap: number
    rails: readonly Band[]
    barBaseRadius: number
    barMaxLength: number
    barWidth: number
    arcRadii: readonly [number, number, number, number]
    arcWidth: number
    gridRadii: readonly number[]
    gridSpokesCount: number
    startAngle: number
  }
  style: {
    background: string
    railColor: string
    barColor: string
    sectorColor: string
    arcColor: string
    gridColor: string
    gridWidth: number
    scorePalette: readonly [low: string, high: string]
    unknownColor: string
  }
}

export type RouteVisRawData = RouteVisPresentation & {
  inputKind: 'record'
  record: RouteVisRecord
  options: RouteVisOptions
  display: null
}

export type RouteVisDisplayData = RouteVisPresentation & {
  inputKind: 'display-proxy'
  record: null
  options: null
  display: {
    barLengths: readonly (number | null)[]
    stageRadii: readonly (number | null)[]
    stageSweeps: readonly (number | null)[]
    scoreColor: string | null
  }
  sourceEvidence?: unknown
  referenceCrop?: unknown
  atlasSize?: unknown
}

export type RouteVisAuthorData = RouteVisPresentation & {
  mode: 'daily'
  inputKind: 'author-summary'
  authorSummary: {
    id: string
    date: string
    hourlyNormalizedMeanDistance: readonly number[]
    normalizedStageCounts: readonly number[]
    normalizedAbnormalScore: number
  }
  authorUnitsToFrame: number
  record: null
  options: null
  display: null
  sourceEvidence?: unknown
  referenceCrop?: unknown
  atlasSize?: unknown
}

export type RouteVisData = RouteVisRawData | RouteVisDisplayData | RouteVisAuthorData

type DatumState = 'known' | 'zero' | 'unknown' | 'proxy'
type Layer = Readonly<{
  id: string
  role: 'rail' | 'hour' | 'stage' | 'score' | 'grid' | 'unknown'
  kind: 'circle' | 'rect' | 'path' | 'line'
  attrs: Readonly<Record<string, number | string>>
}>

function requireRouteVis(condition: unknown, message: string): asserts condition {
  if (!condition) throw new TypeError(`RouteVis ${message}`)
}

const isObject = (value: unknown) => value !== null && typeof value === 'object' && !Array.isArray(value)
const positive = (value: number) => Number.isFinite(value) && value > 0
const nonnegative = (value: number) => Number.isFinite(value) && value >= 0
const hexColor = (value: string) => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
const tag = (index: number) => String(index).padStart(2, '0')

function onlyFields(value: object, allowed: string, field: string) {
  const keys = allowed.split(' ')
  for (const key of Object.keys(value)) {
    requireRouteVis(keys.includes(key), `${field}.${key} is unsupported`)
  }
}

function increasing(radii: readonly number[]) {
  return Array.isArray(radii) && [...radii].every((radius, index) =>
    positive(radius) && (index === 0 || radii[index - 1] < radius))
}

function scoreInnerRadius(layout: RouteVisPresentation['layout']) {
  const scoreBand = layout.rails.find(([, outer]) => outer === layout.scoreRadius)
  return scoreBand?.[0] ?? layout.scoreRadius - layout.arcWidth
}

function validatePresentation({ frame, mode, layout, style }: RouteVisPresentation) {
  requireRouteVis(mode === 'daily' || mode === 'concentric', 'mode must be daily or concentric')
  requireRouteVis(Array.isArray(frame) && frame.length === 4 && [...frame].every(Number.isFinite) &&
    positive(frame[2]) && positive(frame[3]), 'frame must have finite coordinates and positive dimensions')
  requireRouteVis(isObject(layout), 'layout must be an object')
  const { center, scoreRadius, sectorMaxRadius, sectorGap, rails, barBaseRadius, barMaxLength, barWidth,
    arcRadii, arcWidth, gridRadii, gridSpokesCount, startAngle } = layout
  requireRouteVis(Array.isArray(center) && center.length === 2 && [...center].every(Number.isFinite),
    'layout.center must contain two finite coordinates')
  requireRouteVis(positive(scoreRadius) && positive(sectorMaxRadius) &&
    (mode !== 'daily' || scoreRadius <= sectorMaxRadius), 'layout score and sector radii are invalid')
  requireRouteVis(nonnegative(sectorGap), 'layout.sectorGap must be finite and nonnegative')
  requireRouteVis([barBaseRadius, barMaxLength, barWidth, arcWidth].every(positive), 'layout bar and arc dimensions must be finite and positive')
  requireRouteVis(Array.isArray(rails) && [...rails].every(band => Array.isArray(band) &&
    band.length === 2 && positive(band[0]) && positive(band[1]) && band[0] < band[1]), 'layout.rails must contain valid radius spans')
  requireRouteVis(increasing(arcRadii) && arcRadii.length === 4 && arcRadii[0] > arcWidth / 2,
    'layout.arcRadii must contain four increasing positive radii accommodating the arc width')
  requireRouteVis(increasing(gridRadii), 'layout.gridRadii must be increasing positive radii')
  requireRouteVis(Number.isSafeInteger(gridSpokesCount) && gridSpokesCount >= 0 && gridSpokesCount <= 360,
    'layout.gridSpokesCount must be an integer from 0 to 360')
  requireRouteVis(Number.isFinite(startAngle), 'layout.startAngle must be finite')
  if (mode === 'concentric') {
    const inner = scoreInnerRadius(layout)
    requireRouteVis(positive(inner) && inner < scoreRadius, 'layout score ring must have positive width and inner radius')
  }
  requireRouteVis(isObject(style), 'style must be an object')
  requireRouteVis(positive(style.gridWidth), 'style.gridWidth must be finite and positive')
  requireRouteVis(style.background === 'none' || hexColor(style.background), 'style.background must be a hex RGB color or none')
  for (const name of ['railColor', 'barColor', 'sectorColor', 'arcColor', 'gridColor', 'unknownColor'] as const) {
    requireRouteVis(hexColor(style[name]), `style.${name} must be a hex RGB color`)
  }
  requireRouteVis(Array.isArray(style.scorePalette) && style.scorePalette.length === 2 &&
    [...style.scorePalette].every(hexColor), 'style.scorePalette must contain two hex RGB colors')
}

function validateRecord(record: RouteVisRecord, options: RouteVisOptions) {
  requireRouteVis(isObject(record), 'record must be an object')
  requireRouteVis(isObject(options), 'options must be an object')
  requireRouteVis(typeof record.id === 'string' && record.id.trim().length > 0, 'record.id must be a nonempty string')
  requireRouteVis(record.date === undefined || typeof record.date === 'string', 'record.date must be a string')
  requireRouteVis(positive(options.distanceMax), 'options.distanceMax must be finite and positive')
  requireRouteVis(positive(options.stageCountMax), 'options.stageCountMax must be finite and positive')
  requireRouteVis(Array.isArray(options.scoreDomain) && options.scoreDomain.length === 2 &&
    [...options.scoreDomain].every(Number.isFinite) && options.scoreDomain[0] < options.scoreDomain[1],
  'options.scoreDomain must contain two increasing finite numbers')

  requireRouteVis(Array.isArray(record.hourly) && record.hourly.length <= 24, 'record.hourly must be an array of up to 24 hours')
  const seenHours = new Set<number>()
  for (const entry of record.hourly) {
    requireRouteVis(isObject(entry), 'record.hourly entries must be objects')
    const { hour, meanDistance } = entry
    requireRouteVis(Number.isInteger(hour) && hour >= 0 && hour < 24 && !seenHours.has(hour),
      'record.hourly hours must be unique integers from 0 to 23')
    requireRouteVis(meanDistance === null || (nonnegative(meanDistance) && meanDistance <= options.distanceMax),
      `record.hourly[${hour}].meanDistance must be null or within 0 and distanceMax`)
    seenHours.add(hour)
  }
  requireRouteVis(Array.isArray(record.stageCounts) && record.stageCounts.length === 4, 'record.stageCounts must contain four values')
  for (const count of record.stageCounts) {
    requireRouteVis(count === null || (Number.isSafeInteger(count) && count >= 0 && count <= options.stageCountMax),
      'record.stageCounts entries must be null or safe integers within 0 and stageCountMax')
  }
  const score = record.abnormalScore
  const [low, high] = options.scoreDomain
  requireRouteVis(score === null || (Number.isFinite(score) && score >= low && score <= high),
    'record.abnormalScore must be null or within scoreDomain')
}

function validateDisplay(data: RouteVisDisplayData) {
  requireRouteVis(data.record === null && data.options === null && isObject(data.display),
    'display-proxy data requires display coordinates and null record and options')
  onlyFields(data.display, 'barLengths stageRadii stageSweeps scoreColor', 'display')
  const displayArrays = [
    ['barLengths', 24, data.layout.barMaxLength],
    ['stageRadii', 4, data.layout.sectorMaxRadius],
    ['stageSweeps', 4, 360],
  ] as const
  for (const [name, count, max] of displayArrays) {
    const values = data.display[name]
    requireRouteVis(Array.isArray(values) && values.length === count &&
      [...values].every(value => value === null || (nonnegative(value) && value <= max)),
    `display.${name} must contain ${count} entries that are null or within 0 and ${max}`)
  }
  requireRouteVis(data.display.scoreColor === null || hexColor(data.display.scoreColor), 'display.scoreColor must be null or a hex RGB color')
}

function validateData(data: RouteVisData) {
  requireRouteVis(isObject(data), 'data must be an object')
  const kind = data.inputKind
  requireRouteVis(kind === 'record' || kind === 'display-proxy' || kind === 'author-summary',
    'inputKind must be record, display-proxy or author-summary')
  const fields = 'frame mode layout style inputKind record options display'
  const sourceFields = ' sourceEvidence referenceCrop atlasSize'
  const authorFields = ' authorSummary authorUnitsToFrame'
  onlyFields(data, kind === 'record' ? fields : fields + sourceFields + (kind === 'author-summary' ? authorFields : ''), 'data')
  validatePresentation(data)
  onlyFields(data.layout, 'center scoreRadius sectorMaxRadius sectorGap rails barBaseRadius barMaxLength barWidth arcRadii arcWidth gridRadii gridSpokesCount startAngle', 'layout')
  onlyFields(data.style, 'background railColor barColor sectorColor arcColor gridColor gridWidth scorePalette unknownColor', 'style')
  if (data.inputKind === 'record') {
    requireRouteVis(data.display === null, 'record data requires null display')
    validateRecord(data.record, data.options)
    onlyFields(data.record, 'id date hourly stageCounts abnormalScore', 'record')
    onlyFields(data.options, 'distanceMax stageCountMax scoreDomain', 'options')
    for (const entry of data.record.hourly) onlyFields(entry, 'hour meanDistance', 'record.hourly')
  } else if (data.inputKind === 'display-proxy') {
    validateDisplay(data)
  } else {
    validateAuthorSummary(data)
  }
}

function validateAuthorSummary(data: RouteVisAuthorData) {
  const { authorSummary: summary, authorUnitsToFrame: scale } = data
  requireRouteVis(data.mode === 'daily' && data.record === null && data.options === null && data.display === null,
    'author-summary requires daily mode and null record, options and display')
  requireRouteVis(positive(scale) && Number.isFinite(44 * scale), 'authorUnitsToFrame must support finite author geometry')
  requireRouteVis(isObject(summary), 'authorSummary must be an object')
  onlyFields(summary, 'id date hourlyNormalizedMeanDistance normalizedStageCounts normalizedAbnormalScore', 'authorSummary')
  requireRouteVis(typeof summary.id === 'string' && /^\d{8}$/.test(summary.id) &&
    typeof summary.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(summary.date) &&
    summary.date.replaceAll('-', '') === summary.id, 'authorSummary requires a matching date and ID')
  const normalized = (value: number) => nonnegative(value) && value <= 1
  requireRouteVis(Array.isArray(summary.hourlyNormalizedMeanDistance) && summary.hourlyNormalizedMeanDistance.length === 24 &&
    [...summary.hourlyNormalizedMeanDistance].every(normalized), 'authorSummary.hourlyNormalizedMeanDistance requires 24 normalized values')
  requireRouteVis(Array.isArray(summary.normalizedStageCounts) && summary.normalizedStageCounts.length === 4 &&
    [...summary.normalizedStageCounts].every(normalized), 'authorSummary.normalizedStageCounts requires four normalized values')
  requireRouteVis(normalized(summary.normalizedAbnormalScore), 'authorSummary.normalizedAbnormalScore must be within [0,1]')
}

// Radius knots and stroke geometry come from the authors' released overview.
function authorStageRadius(fraction: number) {
  return fraction <= 0.02 ? 6 + 3 * (fraction / 0.02) : 9 + (16.4 - 9) * ((fraction - 0.02) / 0.98)
}

const datumState = (value: number | null, proxy: boolean): DatumState =>
  proxy ? 'proxy' : value === null ? 'unknown' : value === 0 ? 'zero' : 'known'

function interpolateColor([low, high]: readonly [string, string], fraction: number) {
  const channels = [1, 3, 5].map(offset => {
    const start = Number.parseInt(low.slice(offset, offset + 2), 16)
    const end = Number.parseInt(high.slice(offset, offset + 2), 16)
    return Math.round(start + (end - start) * fraction).toString(16).padStart(2, '0')
  })
  return '#' + channels.join('')
}

function scoreFraction(score: number, [low, high]: RouteVisOptions['scoreDomain']) {
  const span = high - low
  if (Number.isFinite(span)) return (score - low) / span
  return (score / 2 - low / 2) / (high / 2 - low / 2)
}

function fullRing(cx: number, cy: number, outer: number, inner: number) {
  const circlePath = (radius: number, direction: number) =>
    `M ${cx + radius} ${cy} A ${radius} ${radius} 0 0 ${direction} ${cx - radius} ${cy} A ${radius} ${radius} 0 0 ${direction} ${cx + radius} ${cy} Z`
  return `${circlePath(outer, 1)} ${circlePath(inner, 0)}`
}

export function routeVisGeometry(data: RouteVisData) {
  validateData(data)
  const { layout, style, mode, record, options, display, inputKind } = data
  const author = data.inputKind === 'author-summary' ? data : null
  const authorSummary = author?.authorSummary
  const authorScale = author?.authorUnitsToFrame ?? 1
  const [cx, cy] = layout.center
  const startAngle = layout.startAngle % 360
  const [x, y, width, height] = data.frame
  const frame: Frame = Object.freeze([x, y, width, height])
  const layerList: Layer[] = []
  const hourValues = new Map(record?.hourly.map(({ hour, meanDistance }) => [hour, meanDistance]))
  const hours = Array.from({ length: 24 }, (_, hour) => {
    const normalizedDistance = authorSummary?.hourlyNormalizedMeanDistance[hour]
    const value = normalizedDistance ?? hourValues.get(hour) ?? null
    const distanceFraction = normalizedDistance ?? (value === null || options === null ? null : value / options.distanceMax)
    const length = display ? display.barLengths[hour] : distanceFraction === null ? null :
      distanceFraction * (author ? 3.2 * authorScale : layout.barMaxLength)
    return Object.freeze({
      hour, angle: startAngle + hour * 15, value,
      fraction: display ? length === null ? null : length / layout.barMaxLength : distanceFraction,
      length, state: datumState(value, display !== null),
    })
  })
  const stages = layout.arcRadii.map((arcRadius, stage) => {
    const normalizedCount = authorSummary?.normalizedStageCounts[stage]
    const value = normalizedCount ?? record?.stageCounts[stage] ?? null
    const countFraction = normalizedCount ?? (value === null || options === null ? null : value / options.stageCountMax)
    const radius = normalizedCount !== undefined ? authorStageRadius(normalizedCount) * authorScale :
      display ? display.stageRadii[stage] : countFraction === null ? null : Math.sqrt(countFraction) * layout.sectorMaxRadius
    // The innermost circumference sets the maximum length shared by all four arcs.
    const sweep = author ? null : display ? display.stageSweeps[stage]
      : countFraction === null ? null : 360 * countFraction * (layout.arcRadii[0] / arcRadius)
    const displayFraction = mode === 'daily'
      ? radius === null ? null : (radius / layout.sectorMaxRadius) ** 2
      : sweep === null ? null : sweep / 360
    return Object.freeze({ stage, value, radius, sweep, fraction: display ? displayFraction : countFraction, state: datumState(value, display !== null) })
  })
  const score = authorSummary?.normalizedAbnormalScore ?? record?.abnormalScore ?? null
  const fraction = score === null || options === null ? null : scoreFraction(score, options.scoreDomain)
  const scoreColor = display ? display.scoreColor : fraction === null ? null : interpolateColor(style.scorePalette, fraction)
  const channels = display
    ? [...(mode === 'daily' ? display.barLengths : []), ...(mode === 'daily' ? display.stageRadii : display.stageSweeps), display.scoreColor]
    : [...hours.map(hour => hour.value), ...stages.map(stage => stage.value), score]
  const state = channels.every(value => value === null) ? 'unknown'
    : channels.includes(null) ? 'partial' : channels.every(value => value === 0) ? 'zero' : 'known'

  // Start with the nominal frame, then grow it by the support of every rendered mark.
  let minX = x
  let minY = y
  let maxX = x + width
  let maxY = y + height
  const extend = (px: number, py: number, pad = 0) => {
    minX = Math.min(minX, px - pad)
    minY = Math.min(minY, py - pad)
    maxX = Math.max(maxX, px + pad)
    maxY = Math.max(maxY, py + pad)
  }
  const layer = (id: string, role: Layer['role'], kind: Layer['kind'], attrs: Layer['attrs']) =>
    layerList.push(Object.freeze({ id, role, kind, attrs: Object.freeze(attrs) }))
  const arcBounds = (radius: number, start: number, end: number) => {
    const angles = [start, end]
    for (let angle = Math.ceil(start / 90) * 90; angle < end; angle += 90) angles.push(angle)
    for (const angle of angles) {
      const { x: px, y: py } = polar(cx, cy, radius, angle)
      extend(px, py)
    }
  }
  const ring = (id: string, role: Layer['role'], inner: number, outer: number, fill: string) => {
    layer(id, role, 'path', { d: fullRing(cx, cy, outer, inner), fill })
    extend(cx, cy, outer)
  }
  const unknown = (id: string, px: number, py: number, radius: number) => {
    const strokeWidth = radius / 2
    layer(`unknown-${id}`, 'unknown', 'circle',
      { cx: px, cy: py, r: radius, fill: 'none', stroke: style.unknownColor, 'stroke-width': strokeWidth })
    extend(px, py, radius + strokeWidth / 2)
  }

  if (authorSummary) {
    for (const [index, [radius, stroke]] of [[18.5, 0.7], [17, 1]].entries()) {
      layer(`rail-${index}`, 'rail', 'circle', {
        cx, cy, r: radius * authorScale, fill: '#ffffff', stroke: '#c0c0c0', 'stroke-width': stroke * authorScale,
      })
      extend(cx, cy, (radius + stroke / 2) * authorScale)
    }
    for (const { hour, angle, length } of hours) {
      if (!length) continue
      const first = polar(cx, cy, 18.8 * authorScale, angle)
      const last = polar(cx, cy, 18.8 * authorScale + length, angle)
      layer(`hour-${tag(hour)}`, 'hour', 'line', {
        x1: first.x, y1: first.y, x2: last.x, y2: last.y, stroke: '#c0c0c0',
        'stroke-width': 2 * authorScale,
      })
      const tangent = polar(0, 0, authorScale, angle + 90)
      for (const point of [first, last]) {
        extend(point.x - tangent.x, point.y - tangent.y)
        extend(point.x + tangent.x, point.y + tangent.y)
      }
    }
    for (const { stage, radius } of stages) {
      const a = 6.5 * authorScale
      const b = radius as number
      const start = startAngle + stage * 90
      const stroke = 0.4 * authorScale
      layer(`stage-${stage}`, 'stage', 'path', {
        d: annularPath(cx, cy, Math.max(a, b), Math.min(a, b), start, start + 90),
        fill: '#a9a9a9', stroke: '#ffffff', 'stroke-width': stroke,
      })
      // The whitespace stroke can cross the sector edge at its radial join.
      extend(cx, cy, Math.max(a, b) + stroke)
    }
    const radius = 6.7 * authorScale
    layer('score', 'score', 'circle', {
      cx, cy, r: radius, fill: '#000000', opacity: 0.5 + 0.3 * authorSummary.normalizedAbnormalScore,
    })
    extend(cx, cy, radius)
  } else if (mode === 'daily') {
    layout.rails.forEach(([inner, outer], index) => ring(`rail-${index}`, 'rail', inner, outer, style.railColor))
    for (const hour of hours) {
      const id = `hour-${tag(hour.hour)}`
      const { angle, length } = hour
      if (length === null && hour.state === 'unknown') {
        const radius = layout.barWidth / 4
        const point = polar(cx, cy, Math.max(0, layout.barBaseRadius - radius * 2), angle)
        unknown(id, point.x, point.y, radius)
      }
      if (!length) continue
      const halfWidth = layout.barWidth / 2
      const tipRadius = layout.barBaseRadius + length
      const rotation = angle + 90
      layer(id, 'hour', 'rect', {
        x: cx - halfWidth, y: cy - tipRadius, width: layout.barWidth, height: length,
        fill: style.barColor, transform: `rotate(${rotation} ${cx} ${cy})`,
      })
      const { x: cosine, y: sine } = polar(0, 0, 1, rotation)
      for (const dx of [-halfWidth, halfWidth]) {
        for (const radial of [layout.barBaseRadius, tipRadius]) {
          extend(cx + dx * cosine + radial * sine, cy + dx * sine - radial * cosine)
        }
      }
    }
    for (const stage of stages) {
      const id = `stage-${stage.stage}`
      const start = startAngle + stage.stage * 90
      const radius = stage.radius
      if (stage.state === 'unknown') {
        const point = polar(cx, cy, layout.scoreRadius / 2 + layout.sectorMaxRadius / 2, start + 45)
        unknown(id, point.x, point.y, layout.scoreRadius / 8)
      }
      const gap = layout.sectorGap / 2
      if (radius === null || radius <= Math.SQRT2 * gap) continue
      // Keep the measured circle center and trim each quarter at two parallel offsets.
      const gapAngle = Math.asin(gap / radius) * 180 / Math.PI
      const from = start + gapAngle
      const to = start + 90 - gapAngle
      const first = polar(cx, cy, radius, from)
      const last = polar(cx, cy, radius, to)
      const corner = polar(cx, cy, gap * Math.SQRT2, start + 45)
      layer(id, 'stage', 'path', {
        d: `M ${corner.x} ${corner.y} L ${first.x} ${first.y} A ${radius} ${radius} 0 0 1 ${last.x} ${last.y} Z`,
        fill: style.sectorColor,
      })
      extend(corner.x, corner.y)
      arcBounds(radius, from, to)
    }
    if (scoreColor !== null) {
      layer('score', 'score', 'circle', { cx, cy, r: layout.scoreRadius, fill: scoreColor })
      extend(cx, cy, layout.scoreRadius)
    } else if (record) {
      unknown('score', cx, cy, layout.scoreRadius / 2)
    }
  } else {
    const scoreInner = scoreInnerRadius(layout)
    const guideStyle = { stroke: style.gridColor, 'stroke-width': style.gridWidth, fill: 'none' }
    layout.gridRadii.forEach((radius, index) => {
      layer(`grid-circle-${index}`, 'grid', 'circle', { cx, cy, r: radius, ...guideStyle })
      extend(cx, cy, radius + style.gridWidth / 2)
    })
    const gridInner = layout.gridRadii[0] ?? layout.arcRadii[0] - layout.arcWidth / 2
    const gridOuter = layout.gridRadii.length > 1 ? layout.gridRadii[layout.gridRadii.length - 1] : scoreInner
    if (gridInner < gridOuter) {
      for (let spoke = 0; spoke < layout.gridSpokesCount; spoke++) {
        const angle = startAngle + spoke * 360 / layout.gridSpokesCount
        const first = polar(cx, cy, gridInner, angle)
        const last = polar(cx, cy, gridOuter, angle)
        layer(`grid-spoke-${tag(spoke)}`, 'grid', 'line',
          { x1: first.x, y1: first.y, x2: last.x, y2: last.y, ...guideStyle, 'stroke-linecap': 'round' })
        extend(first.x, first.y, style.gridWidth / 2)
        extend(last.x, last.y, style.gridWidth / 2)
      }
    }
    for (const stage of stages) {
      const id = `stage-${stage.stage}`
      const radius = layout.arcRadii[stage.stage]
      const { sweep } = stage
      const outer = radius + layout.arcWidth / 2
      const inner = radius - layout.arcWidth / 2
      if (stage.state === 'unknown') {
        const point = polar(cx, cy, radius, startAngle)
        unknown(id, point.x, point.y, layout.arcWidth / 4)
      }
      if (!sweep) continue
      if (sweep === 360) {
        ring(id, 'stage', inner, outer, style.arcColor)
      } else {
        const end = startAngle + sweep
        layer(id, 'stage', 'path', { d: annularPath(cx, cy, outer, inner, startAngle, end), fill: style.arcColor })
        arcBounds(outer, startAngle, end)
        arcBounds(inner, startAngle, end)
      }
    }
    if (scoreColor !== null) {
      ring('score', 'score', scoreInner, layout.scoreRadius, scoreColor)
    } else if (record) {
      const point = polar(cx, cy, scoreInner / 2 + layout.scoreRadius / 2, startAngle)
      unknown('score', point.x, point.y, (layout.scoreRadius - scoreInner) / 3)
    }
  }

  const bounds = [minX, minY, maxX - minX, maxY - minY]
  requireRouteVis(bounds.every(Number.isFinite) && positive(bounds[2]) && positive(bounds[3]), 'generated geometry must have finite positive viewBox bounds')
  const recordId = authorSummary?.id ?? record?.id ?? null
  return Object.freeze({
    background: style.background, title: recordId, inputKind, mode, state, recordId, frame, viewBox: bounds.join(' '),
    layers: Object.freeze(layerList), hours: Object.freeze(hours), stages: Object.freeze(stages),
  })
}

export function routeVisWithRecord(template: RouteVisPresentation, record: RouteVisRecord, options: RouteVisOptions): RouteVisRawData {
  requireRouteVis(isObject(template), 'template must be an object')
  validatePresentation(template)
  validateRecord(record, options)
  const { frame, mode, layout, style } = template
  const data: RouteVisRawData = {
    frame: [...frame], mode, inputKind: 'record', display: null,
    layout: {
      center: [...layout.center], scoreRadius: layout.scoreRadius, sectorMaxRadius: layout.sectorMaxRadius,
      sectorGap: layout.sectorGap, rails: layout.rails.map(([inner, outer]) => [inner, outer]),
      barBaseRadius: layout.barBaseRadius, barMaxLength: layout.barMaxLength, barWidth: layout.barWidth,
      arcRadii: [...layout.arcRadii], arcWidth: layout.arcWidth, gridRadii: [...layout.gridRadii],
      gridSpokesCount: layout.gridSpokesCount, startAngle: layout.startAngle,
    },
    style: {
      background: style.background, railColor: style.railColor, barColor: style.barColor, sectorColor: style.sectorColor,
      arcColor: style.arcColor, gridColor: style.gridColor, gridWidth: style.gridWidth,
      scorePalette: [...style.scorePalette], unknownColor: style.unknownColor,
    },
    record: {
      id: record.id, ...(record.date === undefined ? {} : { date: record.date }),
      hourly: record.hourly.map(({ hour, meanDistance }) => ({ hour, meanDistance })),
      stageCounts: [...record.stageCounts], abnormalScore: record.abnormalScore,
    },
    options: { distanceMax: options.distanceMax, stageCountMax: options.stageCountMax, scoreDomain: [...options.scoreDomain] },
  }
  routeVisGeometry(data)
  return data
}
