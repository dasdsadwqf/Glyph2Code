import { arcPoint, signalArc } from '../_shared/mcda.ts'

type Point = [number, number]
type Bounds = [number, number, number, number]
type AngularState = 'unknown' | 'unknown-direction' | 'aligned' | 'deviated'
type DepthState = 'unknown' | 'below-target' | 'at-target' | 'overshoot'
export type ProjectiveNeedleVariant = 'circle' | 'crosshairs' | 'arrow'

export interface ProjectiveNeedleRecord {
  id: string
  angularErrorDegrees: number | null
  correctionBearingDegrees: number | null
  usedDepthMm: number | null
  targetDepthMm: number | null
}

interface ColorAnchor { error: number; color: string }

export interface ProjectiveNeedleOptions {
  variant: ProjectiveNeedleVariant
  angleMaxDegrees: number
  overshootRangeMm: number
  scale: 'linear' | 'logarithmic'
  b: number
  t: number
  colors: { mode: 'continuous' | 'discrete'; angular: ColorAnchor[]; depth: ColorAnchor[] }
}

interface FrameLayout { frame: Point; origin: Point }
interface CircleLayout extends FrameLayout {
  variant: 'circle'
  depthRadius: number
  angularRadius: number
  maxApertureDegrees: number
  maxOvershootRadius: number
  overshootHoleRadius: number
}
interface CrosshairsLayout extends FrameLayout {
  variant: 'crosshairs'
  guideRadii: [number | null, number, number]
  guideBounds: Bounds
  markerRadius: number
  markerArmRadius: number
  crossMaxOffset: number
  maxOvershootWidth: number
  tickSpacing: number
  tickHalfLength: number
  tickWidth?: number
  centerReferenceArm: number
  centerReferenceWidth: number
}
interface ArrowLayout extends FrameLayout {
  variant: 'arrow'
  gauge: Bounds
  gaugeWallWidth?: number
  clipShallowProgressTip?: true
  gaugeDividers: number[]
  gaugeTipHeight: number
  progressTipHeight: number
  arrowMaxLength: number
  arrowShaftWidth: number
  arrowHeadWidth: number
  arrowHeadLength: number
  dotRadius: number
  maxOvershootLength: number
  overshootWidth: number
}
export type ProjectiveNeedleLayout = CircleLayout | CrosshairsLayout | ArrowLayout

export interface ProjectiveNeedleStyle {
  background: string
  guideColor: string
  guideWidth: number
  angularWidth: number
  markerColor: string
  markerWidth: number
  depthOutlineWidth: number
  overshootColor: string
}

export interface ProjectiveNeedleDisplay {
  id: string
  variant: ProjectiveNeedleVariant
  angularState: 'aligned' | 'deviated'
  depthState: Exclude<DepthState, 'unknown'>
  bearingDegrees: number | null
  apertureDegrees: number | null
  markerCenter: Point | null
  /** Source-visible inner and outer radii of the right, bottom, left and top moved arms. */
  movedMarkerArms?: [Point, Point, Point, Point]
  arrowLength: number | null
  depthFactor: number
  overshootExtent: number
  angularColor: string
  depthColor: string | null
  overshootColor: string | null
}

interface SourceViewport { frame: Point; transform: [number, number, number, number]; clipToFrame: true }

export interface ProjectiveNeedleData {
  inputKind: 'record' | 'display-proxy'
  record: ProjectiveNeedleRecord | null
  options: ProjectiveNeedleOptions | null
  display: ProjectiveNeedleDisplay | null
  layout: ProjectiveNeedleLayout
  style: ProjectiveNeedleStyle
  sourceViewport: SourceViewport | null
}

type LayerName = 'angular-guide' | 'angular-reference' | 'angular-indicator' | 'depth-guide' | 'depth-fill' | 'overshoot'
type Mark = { tag: 'circle' | 'line' | 'path' | 'polygon' | 'rect'; attrs: Record<string, string | number> }
interface Layer { layer: LayerName; marks: Mark[] }
interface Visual {
  bearingDegrees: number | null
  apertureDegrees: number | null
  markerCenter: Point | null
  arrowLength: number | null
  arrowTip: Point | null
}
interface Encoding {
  recordId: string | null
  displayId: string | null
  angularState: AngularState
  depthState: DepthState
  angularErrorDegrees: number | null
  correctionBearingDegrees: number | null
  usedDepthMm: number | null
  targetDepthMm: number | null
  signedDepthErrorMm: number | null
  absoluteDepthErrorMm: number | null
  angleFactor: number | null
  depthFactor: number | null
  overshootFactor: number | null
  angularOverflow: boolean | null
  overshootOverflow: boolean | null
  angularColor: string | null
  depthColor: string | null
  overshootColor: string | null
}
export interface ProjectiveNeedleGeometry extends Encoding {
  inputKind: ProjectiveNeedleData['inputKind']
  provenance: 'caller-record' | 'source-display-estimate'
  variant: ProjectiveNeedleVariant
  frame: Point
  origin: Point
  sourceViewport: SourceViewport | null
  style: ProjectiveNeedleStyle
  visual: Visual
  layers: Layer[]
}

export const projectiveNeedleDefaultStyle: Readonly<ProjectiveNeedleStyle> = Object.freeze({
  background: '#080808', guideColor: '#ffffff', guideWidth: 2.5, angularWidth: 3, markerColor: '#11e3e2',
  markerWidth: 2.5, depthOutlineWidth: 2, overshootColor: '#ff4515',
})

export function projectiveNeedleDefaultLayout(variant: ProjectiveNeedleVariant): ProjectiveNeedleLayout {
  const base: FrameLayout = { frame: [320, 320], origin: [160, 160] }
  switch (variant) {
    case 'circle':
      return { ...base, variant, depthRadius: 117, angularRadius: 128, maxApertureDegrees: 126, maxOvershootRadius: 50, overshootHoleRadius: 5 }
    case 'crosshairs':
      return {
        ...base, variant, guideRadii: [21, 62, 102], guideBounds: [46, 46, 274, 274], markerRadius: 20,
        markerArmRadius: 29, crossMaxOffset: 107, maxOvershootWidth: 39, tickSpacing: 10.2, tickHalfLength: 4,
        centerReferenceArm: 10, centerReferenceWidth: 3,
      }
    case 'arrow':
      return {
        ...base, variant, origin: [178, 151], gauge: [20, 25, 43, 245], gaugeDividers: Array.from({ length: 12 }, (_, i) => 25 + i * 20),
        gaugeTipHeight: 16, progressTipHeight: 16, arrowMaxLength: 122, arrowShaftWidth: 4, arrowHeadWidth: 15,
        arrowHeadLength: 19, dotRadius: 9, maxOvershootLength: 50, overshootWidth: 20,
      }
    default: throw new Error('Invalid needle guidance style type')
  }
}

export function projectiveNeedleWithRecord(
  data: ProjectiveNeedleData,
  record: ProjectiveNeedleRecord | null,
  options: ProjectiveNeedleOptions,
  layout?: ProjectiveNeedleLayout,
  style?: ProjectiveNeedleStyle,
): ProjectiveNeedleData {
  return {
    inputKind: 'record', record, options, display: null, sourceViewport: null,
    layout: layout !== undefined ? layout : (data.inputKind === 'record' && data.layout.variant === options.variant
      ? data.layout : projectiveNeedleDefaultLayout(options.variant)),
    style: style !== undefined ? style : (data.inputKind === 'record' ? data.style : { ...projectiveNeedleDefaultStyle }),
  }
}

const variants = ['circle', 'crosshairs', 'arrow'] as const
const angularStates = ['aligned', 'deviated'] as const
const depthStates = ['below-target', 'at-target', 'overshoot'] as const
// SVG lengths below this floor can quantize to zero in Chromium's fixed-size geometry.
const minSvgLength = 2 ** -19
const maxSvgCoordinate = 2 ** 22
const hex6 = /^#[0-9a-f]{6}$/i
const isNumber = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
const isCoordinate = (value: unknown): value is number => isNumber(value) && Math.abs(value) <= maxSvgCoordinate
const isSize = (value: unknown): value is number => isCoordinate(value) && value >= minSvgLength
const isOptionalSize = (value: unknown): value is number => value === 0 || isSize(value)
const isColor = (value: unknown): value is string => typeof value === 'string' && hex6.test(value)
const isId = (value: unknown): value is string => typeof value === 'string' && !!value.trim()
const isRatio = (value: unknown): value is number => isNumber(value) && value >= 0 && value <= 1
const isBearing = (value: unknown): value is number => isNumber(value) && value >= 0 && value < 360
const isPoint = (value: unknown, itemCheck = isCoordinate): value is Point =>
  Array.isArray(value) && value.length === 2 && itemCheck(value[0]) && itemCheck(value[1])
const isBounds = (value: unknown): value is Bounds =>
  Array.isArray(value) && value.length === 4 && Array.from(value).every(isCoordinate)
  && isSize(value[2] - value[0]) && isSize(value[3] - value[1])

function require(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message)
}

function validateLayout(layout: ProjectiveNeedleLayout) {
  require(layout && variants.includes(layout.variant) && isPoint(layout.frame, isSize) && isPoint(layout.origin), 'Invalid needle guidance canvas')
  switch (layout.variant) {
    case 'circle':
      require([layout.depthRadius, layout.angularRadius, layout.maxOvershootRadius].every(isSize)
        && layout.angularRadius > layout.depthRadius && layout.maxOvershootRadius <= layout.depthRadius
        && isOptionalSize(layout.overshootHoleRadius) && layout.overshootHoleRadius < layout.maxOvershootRadius
        && isBearing(layout.maxApertureDegrees) && layout.maxApertureDegrees > 0, 'Invalid circular guide range')
      break
    case 'crosshairs': {
      const radii = layout.guideRadii
      require(Array.isArray(radii) && radii.length === 3 && (radii[0] === null || (isSize(radii[0]) && radii[0] < radii[1]))
        && isSize(radii[1]) && isSize(radii[2]) && radii[1] < radii[2] && isBounds(layout.guideBounds)
        && [layout.markerRadius, layout.markerArmRadius, layout.crossMaxOffset, layout.maxOvershootWidth, layout.tickSpacing].every(isSize)
        && layout.markerArmRadius >= layout.markerRadius && isOptionalSize(layout.tickHalfLength)
        && (layout.tickWidth === undefined || isSize(layout.tickWidth))
        && isOptionalSize(layout.centerReferenceArm) && isOptionalSize(layout.centerReferenceWidth)
        && radii[2] / layout.tickSpacing <= 128, 'Invalid crosshair guide range')
      break
    }
    case 'arrow': {
      const gauge = layout.gauge, dividers = layout.gaugeDividers
      require(isBounds(gauge) && Array.isArray(dividers) && dividers.length === 12
        && dividers[0] === gauge[1] && dividers[11] === gauge[3]
        && Array.from(dividers).every((value, i) => isCoordinate(value) && (!i || isSize(value - dividers[i - 1])))
        && (layout.gaugeWallWidth === undefined || isSize(layout.gaugeWallWidth))
        && (layout.clipShallowProgressTip === undefined || layout.clipShallowProgressTip === true)
        && isOptionalSize(layout.progressTipHeight)
        && [layout.gaugeTipHeight, layout.arrowMaxLength, layout.arrowShaftWidth, layout.arrowHeadWidth,
          layout.arrowHeadLength, layout.dotRadius, layout.maxOvershootLength, layout.overshootWidth].every(isSize)
        && layout.arrowHeadWidth >= layout.arrowShaftWidth && layout.arrowHeadLength <= layout.arrowMaxLength, 'Invalid arrow guide range')
      break
    }
  }
}

function validateStyle(style: ProjectiveNeedleStyle) {
  require(style && [style.background, style.guideColor, style.markerColor, style.overshootColor].every(isColor)
    && [style.guideWidth, style.angularWidth, style.markerWidth, style.depthOutlineWidth].every(isOptionalSize), 'Invalid needle guidance stroke style')
}

function validateOptions(options: ProjectiveNeedleOptions, variant: ProjectiveNeedleVariant) {
  require(options && options.variant === variant && ['linear', 'logarithmic'].includes(options.scale)
    && [options.b, options.t, options.angleMaxDegrees, options.overshootRangeMm].every(value => isNumber(value) && value > 0)
    && options.angleMaxDegrees <= 180, 'Invalid needle guidance calibration')
  require(options.colors && ['continuous', 'discrete'].includes(options.colors.mode), 'Invalid error color policy')
  for (const anchors of [options.colors.angular, options.colors.depth]) {
    require(Array.isArray(anchors) && anchors.length > 0
      && Array.from(anchors).every((a, i) => a && isNumber(a.error) && a.error >= 0 && isColor(a.color)
        && (!i || a.error > anchors[i - 1].error)), 'Error color anchors must pair strictly increasing nonnegative values with hex colors')
  }
}

function validateRecord(record: ProjectiveNeedleRecord) {
  require(record && isId(record.id), 'Invalid needle guidance record ID')
  const { angularErrorDegrees, correctionBearingDegrees, usedDepthMm, targetDepthMm } = record
  require(angularErrorDegrees === null || (isNumber(angularErrorDegrees) && angularErrorDegrees >= 0 && angularErrorDegrees <= 180), 'Angular error must be in 0–180° or null')
  require(correctionBearingDegrees === null || isBearing(correctionBearingDegrees), 'Corrected bearing must lie in [0°, 360°) or be null')
  require(usedDepthMm === null || (isNumber(usedDepthMm) && usedDepthMm >= 0), 'Insertion depth must be nonnegative or null')
  require(targetDepthMm === null || (isNumber(targetDepthMm) && targetDepthMm > 0), 'Target depth must be positive or null')
}

function validateDisplay(display: ProjectiveNeedleDisplay, layout: ProjectiveNeedleLayout) {
  require(display && isId(display.id) && display.variant === layout.variant
    && angularStates.includes(display.angularState) && depthStates.includes(display.depthState)
    && (display.angularState === 'aligned' ? display.bearingDegrees === null : isBearing(display.bearingDegrees))
    && isRatio(display.depthFactor) && isOptionalSize(display.overshootExtent) && isColor(display.angularColor)
    && (display.depthFactor ? isColor(display.depthColor) : display.depthColor === null)
    && (display.depthState === 'overshoot'
      ? display.overshootExtent > 0 && isColor(display.overshootColor)
      : display.overshootExtent === 0 && display.overshootColor === null), 'Invalid needle guidance source display estimate')
  if (display.movedMarkerArms !== undefined) {
    const arms=display.movedMarkerArms
    require(layout.variant==='crosshairs' && display.angularState==='deviated' &&
      Array.isArray(arms) && arms.length===4 &&
      arms.every(arm=>Array.isArray(arm) && arm.length===2 &&
        isSize(arm[0]) && isSize(arm[1]) && arm[0]<arm[1]), 'Invalid source crosshair short arm')
  }
  switch (layout.variant) {
    case 'circle':
      require(isBearing(display.apertureDegrees) && (display.apertureDegrees === 0) === (display.angularState === 'aligned')
        && display.markerCenter === null && display.arrowLength === null
        && (!display.overshootExtent || (layout.overshootHoleRadius < display.overshootExtent
          && display.overshootExtent <= layout.depthRadius)), 'Invalid source circle control')
      break
    case 'crosshairs':
      require(isPoint(display.markerCenter) && display.apertureDegrees === null && display.arrowLength === null, 'Invalid source crosshair control')
      break
    case 'arrow':
      require((display.angularState === 'aligned' ? display.arrowLength === null : isSize(display.arrowLength))
        && display.markerCenter === null && display.apertureDegrees === null, 'Invalid source arrow control')
      break
  }
}

function mapFactor(value: number | null, domain: number, options: ProjectiveNeedleOptions): number | null {
  if (value === null) return null
  if (value >= domain) return 1
  if (value === 0) return 0
  const x = value / domain
  const scaled = options.scale === 'linear' ? x : logarithmicFactor(x, value, domain, options.b, options.t)
  require(isNumber(scaled) && scaled > 0, 'Calibrated metric exceeds available precision')
  return Math.min(1, scaled)
}

function logarithmicFactor(x: number, value: number, domain: number, b: number, t: number) {
  const logX = x >= 2 ** -1022 ? Math.log(x) : Math.log(value) - Math.log(domain)
  const logPower = t * logX
  // At this limit the relative correction to x^t is below machine precision.
  if (b < Number.EPSILON) return Math.exp(logPower)
  const z = Math.log(b) + logPower
  const denominator = Math.log1p(b)
  if (z < Math.log(Number.EPSILON)) return Math.exp(z - Math.log(denominator))
  const numerator = z > 0 ? z + Math.log1p(Math.exp(-z)) : Math.log1p(Math.exp(z))
  return numerator / denominator
}

function mapColor(value: number | null, anchors: ColorAnchor[], mode: ProjectiveNeedleOptions['colors']['mode']) {
  if (value === null) return null
  const index = anchors.findIndex(anchor => value <= anchor.error)
  if (index < 0) return anchors[anchors.length - 1].color
  const above = anchors[index]
  if (mode === 'discrete' || index === 0 || value === above.error) return above.color
  const below = anchors[index - 1]
  const amount = (value - below.error) / (above.error - below.error)
  return '#' + [1, 3, 5].map(i => {
    const a = Number.parseInt(below.color.slice(i, i + 2), 16), b = Number.parseInt(above.color.slice(i, i + 2), 16)
    return Math.round(a + (b - a) * amount).toString(16).padStart(2, '0')
  }).join('')
}

const physicalUnknown: Encoding = {
  recordId: null, displayId: null, angularState: 'unknown', depthState: 'unknown', angularErrorDegrees: null,
  correctionBearingDegrees: null, usedDepthMm: null, targetDepthMm: null, signedDepthErrorMm: null, absoluteDepthErrorMm: null,
  angleFactor: null, depthFactor: null, overshootFactor: null, angularOverflow: null, overshootOverflow: null,
  angularColor: null, depthColor: null, overshootColor: null,
}

function encodeRecord(record: ProjectiveNeedleRecord | null, options: ProjectiveNeedleOptions, style: ProjectiveNeedleStyle): Encoding {
  if (record === null) return { ...physicalUnknown }
  validateRecord(record)
  const { id, angularErrorDegrees: angle, correctionBearingDegrees: bearing, usedDepthMm: used, targetDepthMm: target } = record
  const delta = used === null || target === null ? null : used - target
  const absDepth = delta === null ? null : Math.abs(delta)
  const overshoot = delta === null ? null : Math.max(0, delta)
  const { angular, depth, mode } = options.colors
  return {
    recordId: id, displayId: null,
    angularState: angle === null ? 'unknown' : angle === 0 ? 'aligned' : bearing === null ? 'unknown-direction' : 'deviated',
    depthState: delta === null ? 'unknown' : delta < 0 ? 'below-target' : delta > 0 ? 'overshoot' : 'at-target',
    angularErrorDegrees: angle, correctionBearingDegrees: bearing, usedDepthMm: used, targetDepthMm: target,
    signedDepthErrorMm: delta, absoluteDepthErrorMm: absDepth,
    angleFactor: mapFactor(angle, options.angleMaxDegrees, options),
    depthFactor: target === null ? null : mapFactor(used, target, options),
    overshootFactor: mapFactor(overshoot, options.overshootRangeMm, options),
    angularOverflow: angle === null ? null : angle > options.angleMaxDegrees,
    overshootOverflow: overshoot === null ? null : overshoot > options.overshootRangeMm,
    angularColor: mapColor(angle, angular, mode), depthColor: mapColor(absDepth, depth, mode),
    overshootColor: overshoot ? style.overshootColor : null,
  }
}

function offset(origin: Point, bearing: number, radius: number): Point {
  const [x, y] = arcPoint(bearing + 90, radius)
  return [origin[0] + x, origin[1] + y]
}

const circle = ([cx, cy]: Point, r: number, fill: string, stroke = 'none', width = 0): Mark =>
  ({ tag: 'circle', attrs: { cx, cy, r, fill, stroke, 'stroke-width': width } })
const line = ([x1, y1]: Point, [x2, y2]: Point, stroke: string, width: number): Mark =>
  ({ tag: 'line', attrs: { x1, y1, x2, y2, stroke, 'stroke-width': width } })
const polygon = (points: Point[], fill: string, stroke = 'none', width = 0): Mark =>
  ({ tag: 'polygon', attrs: { points: points.map(point => point.join(',')).join(' '), fill, stroke, 'stroke-width': width } })
const path = (d: string, fill: string, stroke = 'none', width = 0, transform = ''): Mark =>
  ({ tag: 'path', attrs: { d, fill, stroke, 'stroke-width': width, 'fill-rule': 'evenodd', ...(transform ? { transform } : {}) } })
const rect = (x: number, y: number, width: number, height: number, fill: string, stroke = 'none', weight = 0): Mark =>
  ({ tag: 'rect', attrs: { x, y, width, height, fill, stroke, 'stroke-width': weight } })
const layer = (name: LayerName, ...marks: Mark[]): Layer => ({ layer: name, marks })

function svgSize(size: number) {
  require(isSize(size), 'Metric dimensions exceed SVG range')
  return size
}

function arcBand(origin: Point, outer: number, inner: number, sweep: number, bearing: number, fill: string, stroke: string, width: number) {
  const arc = signalArc(outer, sweep)
  const transform = `translate(${origin.join(' ')}) rotate(${bearing + (360 - sweep) / 2 + 90})`
  if (fill === 'none') return path(arc, fill, stroke, width, transform)
  if (sweep === 360) return path(`${arc} Z ${inner ? signalArc(inner, 360) + ' Z' : ''}`, fill, stroke, width, transform)
  if (!inner) return path(`${arc} L0 0 Z`, fill, stroke, width, transform)
  const [x, y] = arcPoint(sweep, inner)
  return path(`${arc} L${x} ${y} A${inner} ${inner} 0 ${sweep > 180 ? 1 : 0} 0 0 ${-inner} Z`, fill, stroke, width, transform)
}

const unknownGuideColor = '#777586'

function circleLayers(layout: CircleLayout, style: ProjectiveNeedleStyle, values: Encoding, display: ProjectiveNeedleDisplay | null, visual: Visual): Layer[] {
  const { origin, depthRadius, angularRadius } = layout
  const gap = display?.apertureDegrees ?? (values.angularState === 'deviated' ? values.angleFactor! * layout.maxApertureDegrees : 0)
  const sweep = 360 - gap, bearing = visual.bearingDegrees ?? 0
  const depthGuide = values.depthState === 'unknown' ? unknownGuideColor : style.guideColor
  const angularKnown = values.angularState === 'aligned' || values.angularState === 'deviated'
  const factor = values.depthFactor ?? 0
  const inner = depthRadius * (1 - factor)
  const overshoot = display?.overshootExtent ?? layout.maxOvershootRadius * (values.overshootFactor ?? 0)
  const overshootHole = display ? layout.overshootHoleRadius : layout.overshootHoleRadius * (values.overshootFactor ?? 0)
  visual.apertureDegrees = angularKnown ? gap : null
  if (gap) require(sweep < 360 && isSize(angularRadius * gap * Math.PI / 180), 'Angular opening exceeds SVG precision')
  if (factor) svgSize(depthRadius - inner)
  return [
    layer('depth-fill', ...(factor && values.depthColor ? [arcBand(origin, depthRadius, inner, sweep, bearing, values.depthColor, 'none', 0)] : [])),
    layer('depth-guide', arcBand(origin, depthRadius, 0, sweep, bearing, 'none', depthGuide, style.guideWidth),
      ...(factor && inner && style.depthOutlineWidth ? [arcBand(origin, svgSize(inner), 0, sweep, bearing, 'none', depthGuide, style.depthOutlineWidth)] : [])),
    layer('overshoot', ...(overshoot && values.overshootColor
      ? [arcBand(origin, svgSize(overshoot), overshootHole, 360, 0, values.overshootColor, 'none', 0)] : [])),
    layer('angular-indicator', ...(angularKnown ? [arcBand(origin, angularRadius, 0, sweep, bearing, 'none', values.angularColor!, style.angularWidth)] : [])),
  ]
}

function crosshairsLayers(layout: CrosshairsLayout, style: ProjectiveNeedleStyle, values: Encoding, display: ProjectiveNeedleDisplay | null, visual: Visual): Layer[] {
  const { origin, guideRadii, guideBounds, markerRadius, markerArmRadius } = layout
  const [x, y] = origin
  const [left, top, right, bottom] = guideBounds
  const outer = guideRadii[2]
  const depthGuide = values.depthState === 'unknown' ? unknownGuideColor : style.guideColor
  const depthRadius = outer * (values.depthFactor ?? 0)
  const overshoot = display?.overshootExtent ?? layout.maxOvershootWidth * (values.overshootFactor ?? 0)
  const grid = guideRadii.flatMap(radius => radius === null ? [] : [circle(origin, radius, 'none', depthGuide, style.guideWidth)])
  const axes = [line([left, y], [right, y], style.guideColor, style.guideWidth),
    line([x, top], [x, bottom], style.guideColor, style.guideWidth)]
  const intervalCount = Math.floor(outer / layout.tickSpacing)
  const tickWidth = layout.tickWidth ?? style.guideWidth
  const ticks = layout.tickHalfLength ? Array.from({ length: intervalCount * 2 + 1 }, (_, i) => {
    const dx = (i - intervalCount) * layout.tickSpacing, width = layout.tickHalfLength
    return [
      line([x + dx, y - width], [x + dx, y + width], style.guideColor, tickWidth),
      line([x - width, y + dx], [x + width, y + dx], style.guideColor, tickWidth),
    ]
  }).flat() : []
  const markerCenter = display?.markerCenter ?? (values.angularState === 'aligned' ? origin
    : values.angularState === 'deviated' ? offset(origin, visual.bearingDegrees! + 180, svgSize(layout.crossMaxOffset * values.angleFactor!)) : null)
  visual.markerCenter = markerCenter && [...markerCenter]
  const directions: Point[] = [[1,0],[0,1],[-1,0],[0,-1]]
  const movedArms = markerCenter && display?.movedMarkerArms?.map(([start,end],i) => {
    const [dx,dy] = directions[i]!
    return line([markerCenter[0]+dx*start,markerCenter[1]+dy*start],
      [markerCenter[0]+dx*end,markerCenter[1]+dy*end],style.markerColor,style.markerWidth)
  })
  const marks = markerCenter ? [
    circle(markerCenter, markerRadius, values.angularColor!, style.markerColor, style.markerWidth),
    ...(movedArms ?? [
      line([markerCenter[0] - markerArmRadius, markerCenter[1]], [markerCenter[0] + markerArmRadius, markerCenter[1]], style.markerColor, style.markerWidth),
      line([markerCenter[0], markerCenter[1] - markerArmRadius], [markerCenter[0], markerCenter[1] + markerArmRadius], style.markerColor, style.markerWidth),
    ]),
  ] : []
  const arm = layout.centerReferenceArm
  return [
    layer('overshoot', ...(overshoot && values.overshootColor ? [arcBand(origin, outer + svgSize(overshoot), outer, 360, 0, values.overshootColor, 'none', 0)] : [])),
    layer('depth-fill', ...(depthRadius && values.depthColor ? [circle(origin, svgSize(depthRadius), values.depthColor)] : [])),
    layer('depth-guide', ...grid),
    layer('angular-guide', ...axes, ...ticks),
    layer('angular-indicator', ...marks),
    layer('angular-reference', ...(arm ? [
      line([x - arm, y], [x + arm, y], style.markerColor, layout.centerReferenceWidth),
      line([x, y - arm], [x, y + arm], style.markerColor, layout.centerReferenceWidth),
    ] : [])),
  ]
}

function arrowLayers(layout: ArrowLayout, style: ProjectiveNeedleStyle, values: Encoding, display: ProjectiveNeedleDisplay | null, visual: Visual): Layer[] {
  const { origin, gauge, gaugeDividers, gaugeTipHeight, arrowHeadLength, arrowHeadWidth, arrowShaftWidth, dotRadius } = layout
  const [left, top, right, bottom] = gauge
  const centerX = (left + right) / 2
  const tip: Point = [centerX, bottom + gaugeTipHeight]
  const factor = values.depthFactor ?? 0
  const depthGuide = values.depthState === 'unknown' ? unknownGuideColor : style.guideColor
  const overshoot = display?.overshootExtent ?? (values.overshootFactor
    ? gaugeTipHeight + svgSize(layout.maxOvershootLength * values.overshootFactor) : 0)
  const dividerLines = gaugeDividers.slice(1, -1).map(y => line([left, y], [right, y], depthGuide, style.guideWidth))
  const wallWidth = layout.gaugeWallWidth ?? style.guideWidth
  const gaugeFrame = layout.gaugeWallWidth === undefined
    ? [rect(left, top, right - left, bottom - top, 'none', depthGuide, style.guideWidth)]
    : [line([left, top], [left, bottom], depthGuide, wallWidth), line([right, top], [right, bottom], depthGuide, wallWidth),
      line([left - wallWidth / 2, top], [right + wallWidth / 2, top], depthGuide, style.guideWidth),
      line([left, bottom], [right, bottom], depthGuide, style.guideWidth)]
  const gaugeTipColor = (values.depthState === 'at-target' || values.depthState === 'overshoot') && values.depthColor
    ? values.depthColor : 'none'
  const fillMarks: Mark[] = []
  if (factor && values.depthColor) {
    const height = svgSize((bottom - top) * factor)
    const end = top + height
    const taper = values.depthState === 'below-target' ? layout.progressTipHeight : 0
    if (taper > height && layout.clipShallowProgressTip) {
      const halfWidth = (right - left) * height / (2 * taper)
      fillMarks.push(polygon([[centerX - halfWidth, top], [centerX + halfWidth, top], [centerX, end]], values.depthColor))
    } else {
      const shoulder = end - Math.min(taper, height)
      fillMarks.push(taper ? polygon([
        [left, top], [right, top], [right, shoulder], [centerX, end], [left, shoulder],
      ], values.depthColor) : rect(left, top, right - left, height, values.depthColor))
    }
  }
  const angle = values.angularState
  const length = display?.arrowLength ?? (angle === 'deviated' ? svgSize(layout.arrowMaxLength * values.angleFactor!) : null)
  const marks: Mark[] = []
  if (angle === 'aligned') marks.push(circle(origin, dotRadius, values.angularColor!))
  if (length !== null) {
    const bearing = visual.bearingDegrees!
    const headBase = offset(origin, bearing, length - Math.min(arrowHeadLength, length * .8))
    const side = (point: Point, width: number) => [offset(point, bearing - 90, width / 2), offset(point, bearing + 90, width / 2)] as const
    const [a, g] = side(origin, arrowShaftWidth)
    const [b, f] = side(headBase, arrowShaftWidth)
    const [c, e] = side(headBase, arrowHeadWidth)
    const d = offset(origin, bearing, length)
    visual.arrowLength = length
    visual.arrowTip = d
    marks.push(polygon([a, b, c, d, e, f, g], values.angularColor!))
  }
  return [
    layer('overshoot', ...(overshoot && values.overshootColor ? [polygon([
      [centerX - layout.overshootWidth / 2, bottom], [centerX + layout.overshootWidth / 2, bottom],
      [centerX, bottom + svgSize(overshoot)],
    ], values.overshootColor)] : [])),
    layer('depth-fill', ...fillMarks),
    layer('depth-guide', ...gaugeFrame,
      ...dividerLines, polygon([[left, bottom], [right, bottom], tip], gaugeTipColor, depthGuide, wallWidth)),
    layer('angular-indicator', ...marks),
  ]
}

function validateViewport(viewport: SourceViewport) {
  require(viewport?.clipToFrame === true && isPoint(viewport.frame, isSize)
    && Array.isArray(viewport.transform) && viewport.transform.length === 4, 'Invalid needle guidance source viewport')
  const [sx, sy, tx, ty] = viewport.transform
  require(isSize(sx) && isSize(sy) && isCoordinate(tx) && isCoordinate(ty), 'Invalid needle guidance source transform')
}

export function projectiveNeedleGeometry(data: ProjectiveNeedleData): ProjectiveNeedleGeometry {
  require(data && ['record', 'display-proxy'].includes(data.inputKind), 'Invalid needle guidance input')
  const { inputKind, record, options, display, layout, style, sourceViewport } = data
  validateLayout(layout)
  validateStyle(style)
  const source = inputKind === 'display-proxy'
  let values: Encoding
  if (source) {
    require(record === null && options === null && display !== null && sourceViewport !== null, 'Keep source image estimates separate from physical records and calibration')
    validateDisplay(display, layout)
    validateViewport(sourceViewport)
    values = {
      ...physicalUnknown, displayId: display.id, angularState: display.angularState, depthState: display.depthState,
      depthFactor: display.depthFactor, angularColor: display.angularColor,
      depthColor: display.depthColor, overshootColor: display.overshootColor,
    }
  } else {
    require(options !== null && display === null && sourceViewport === null, 'Physical records require calibration and must exclude source image estimates and viewports')
    validateOptions(options, layout.variant)
    values = encodeRecord(record, options, style)
  }
  const bearing = values.angularState === 'deviated' ? display?.bearingDegrees ?? values.correctionBearingDegrees : null
  const visual: Visual = { bearingDegrees: bearing, apertureDegrees: null, markerCenter: null, arrowLength: null, arrowTip: null }
  const layers = layout.variant === 'circle' ? circleLayers(layout, style, values, display, visual)
    : layout.variant === 'crosshairs' ? crosshairsLayers(layout, style, values, display, visual)
      : arrowLayers(layout, style, values, display, visual)
  return {
    ...values, inputKind, provenance: source ? 'source-display-estimate' : 'caller-record',
    variant: layout.variant, frame: [...(sourceViewport?.frame ?? layout.frame)], origin: [...layout.origin],
    sourceViewport: sourceViewport && { frame: [...sourceViewport.frame], transform: [...sourceViewport.transform], clipToFrame: true },
    style: { ...style }, visual, layers,
  }
}
