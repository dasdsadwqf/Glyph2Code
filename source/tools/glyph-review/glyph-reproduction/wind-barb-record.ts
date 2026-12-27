import { projectFieldArrow } from './field-arrow.ts'
import type { WindBarbLegendPrint } from './wind-barb-legend-print.ts'

export interface WindBarbRecord {
  id: string
  speedKnots: number | null
  fromBearingDegrees: number | null
}

export interface WindBarbStyle {
  shaftLength: number
  shaftWidth: number
  featherWidth: number
  fullFeatherAxial: number
  fullFeatherCross: number
  halfFeatherAxial: number
  halfFeatherCross: number
  featherSpacing: number
  loneHalfFeatherInset: number
  flagAxial: number
  flagCross: number
  flagFeatherGap: number
  calmRadii: readonly [inner: number, outer: number]
  calmWidths: readonly [inner: number, outer: number]
  edgeSoftness: number
  strokeColor: string
  background: string
  padding: number
  featherSide?: 'regular' | 'flipped'
}

export interface WindBarbSourceViewport {
  frame: readonly [width: number, height: number]
  transform: readonly [sx: number, sy: number, tx: number, ty: number]
  clipToFrame: true
}

export interface WindBarbRawData {
  inputKind: 'record'
  record: WindBarbRecord | null
  style: WindBarbStyle
  sourcePose: null
  sourceViewport: null
}

export interface WindBarbSourceData {
  inputKind: 'source-example'
  record: WindBarbRecord
  style: WindBarbStyle
  sourcePose: { fromPageBearingDegrees: number | null; encodedSpeedKnots?: number }
  sourceViewport: WindBarbSourceViewport
  sourcePrint?: WindBarbLegendPrint
}

export type WindBarbData = WindBarbRawData | WindBarbSourceData

type State = 'calm' | 'known' | 'unknown' | 'unknown-direction'
type Point = readonly [x: number, y: number]
type Pennant = readonly [Point, Point, Point]
interface Rect { x: number; y: number; width: number; height: number }
interface Segment { x1: number; y1: number; x2: number; y2: number }
interface Feather extends Segment { kind: 'full' | 'half' }
interface CalmRing { r: number; strokeWidth: number }
interface Counts { flags: number; fullFeathers: number; halfFeathers: number }

export interface WindBarbGeometry {
  inputKind: WindBarbData['inputKind']
  state: State
  recordId: string | null
  speedKnots: number | null
  quantizedSpeedKnots: number | null
  residualKnots: number | null
  fromBearingDegrees: number | null
  drawingFromBearingDegrees: number | null
  flowToPageBearingDegrees: number | null
  counts: Counts | null
  angle: number | null
  style: WindBarbStyle
  bounds: Rect
  viewBox: string
  filterBounds: Rect | null
  transform: WindBarbSourceViewport['transform'] | null
  clipToFrame: boolean
  shaft: Segment | null
  feathers: Feather[]
  flags: Pennant[]
  calmRings: CalmRing[]
}

function requireValue(condition: unknown, field: string): asserts condition {
  if (!condition) throw new TypeError(`Wind barb invalid ${field}`)
}

function checkObject(value: unknown, field: string) {
  requireValue(value !== null && typeof value === 'object' && !Array.isArray(value), field)
}

function svgNumber(value: number) {
  const rounded = Math.fround(value)
  requireValue(Number.isFinite(rounded) && (value === 0 || rounded !== 0), 'SVG number')
  return rounded
}

function svgLength(value: number) {
  // Edge clamps SVGLength attributes even when Float32 can represent the value.
  requireValue(Math.abs(value) <= 33_554_428, 'SVG length range')
  return svgNumber(value)
}

function styleLength(value: number, field: string, positive = true) {
  requireValue(Number.isFinite(value) && (positive ? value > 0 : value >= 0), `style.${field}`)
  svgLength(value)
  return value
}

function hex(value: string, field: string) {
  requireValue(typeof value === 'string' && /^#[\da-f]{6}$/i.test(value), `style.${field}`)
  return value
}

function readStyle(style: WindBarbStyle): WindBarbStyle {
  checkObject(style, 'style')
  const { calmRadii, calmWidths, background, featherSide } = style
  requireValue(Array.isArray(calmRadii) && calmRadii.length === 2, 'style.calmRadii')
  requireValue(Array.isArray(calmWidths) && calmWidths.length === 2, 'style.calmWidths')
  const innerRadius = styleLength(calmRadii[0], 'calmRadii[0]')
  const outerRadius = styleLength(calmRadii[1], 'calmRadii[1]')
  requireValue(Math.fround(innerRadius) < Math.fround(outerRadius), 'style.calmRadii order')
  requireValue(featherSide === undefined || featherSide === 'regular' || featherSide === 'flipped', 'style.featherSide')
  return {
    shaftLength: styleLength(style.shaftLength, 'shaftLength'),
    shaftWidth: styleLength(style.shaftWidth, 'shaftWidth'),
    featherWidth: styleLength(style.featherWidth, 'featherWidth'),
    fullFeatherAxial: styleLength(style.fullFeatherAxial, 'fullFeatherAxial', false),
    fullFeatherCross: styleLength(style.fullFeatherCross, 'fullFeatherCross'),
    halfFeatherAxial: styleLength(style.halfFeatherAxial, 'halfFeatherAxial', false),
    halfFeatherCross: styleLength(style.halfFeatherCross, 'halfFeatherCross'),
    featherSpacing: styleLength(style.featherSpacing, 'featherSpacing'),
    loneHalfFeatherInset: styleLength(style.loneHalfFeatherInset, 'loneHalfFeatherInset', false),
    flagAxial: styleLength(style.flagAxial, 'flagAxial'),
    flagCross: styleLength(style.flagCross, 'flagCross'),
    flagFeatherGap: styleLength(style.flagFeatherGap, 'flagFeatherGap', false),
    calmRadii: [innerRadius, outerRadius],
    calmWidths: [styleLength(calmWidths[0], 'calmWidths[0]'), styleLength(calmWidths[1], 'calmWidths[1]')],
    edgeSoftness: styleLength(style.edgeSoftness, 'edgeSoftness', false),
    strokeColor: hex(style.strokeColor, 'strokeColor'),
    background: background === 'none' ? background : hex(background, 'background'),
    padding: styleLength(style.padding, 'padding', false),
    ...(featherSide === undefined ? {} : { featherSide }),
  }
}

function readRecord(record: WindBarbRecord | null): WindBarbRecord | null {
  if (record === null) return null
  checkObject(record, 'record')
  const { id, speedKnots, fromBearingDegrees } = record
  requireValue(typeof id === 'string' && id.trim().length > 0, 'record.id')
  requireValue(speedKnots === null || (Number.isFinite(speedKnots) && speedKnots >= 0), 'record.speedKnots')
  requireValue(fromBearingDegrees === null || Number.isFinite(fromBearingDegrees), 'record.fromBearingDegrees')
  return { id, speedKnots, fromBearingDegrees }
}

function normalizeBearing(value: number) {
  const turn = value % 360
  return turn < 0 ? (turn + 360) % 360 : turn || 0
}

function readViewport(viewport: WindBarbSourceViewport): WindBarbSourceViewport {
  checkObject(viewport, 'sourceViewport')
  const { frame, transform, clipToFrame } = viewport
  requireValue(Array.isArray(frame) && frame.length === 2, 'sourceViewport.frame')
  const [width, height] = frame
  requireValue(width > 0 && height > 0 && Number.isFinite(width) && Number.isFinite(height), 'sourceViewport.frame size')
  svgLength(width)
  svgLength(height)
  requireValue(Array.isArray(transform) && transform.length === 4, 'sourceViewport.transform')
  const [sx, sy, tx, ty] = transform
  requireValue(sx > 0 && sy > 0, 'sourceViewport.transform scale')
  for (const value of [sx, sy, tx, ty]) {
    requireValue(Number.isFinite(value), 'sourceViewport.transform value')
    svgNumber(value)
  }
  requireValue(clipToFrame === true, 'sourceViewport.clipToFrame')
  return { frame: [width, height], transform: [sx, sy, tx, ty], clipToFrame }
}

function checkRect({ x, y, width, height }: Rect) {
  const left = svgLength(x)
  const top = svgLength(y)
  requireValue(
    left < svgNumber(left + svgLength(width)) && top < svgNumber(top + svgLength(height)),
    'SVG collapsed bounds',
  )
  svgLength(x + width)
  svgLength(y + height)
}

function checkPlacedRect({ x, y, width, height }: Rect, transform: WindBarbSourceViewport['transform']) {
  const [sx, sy, tx, ty] = transform.map(svgNumber) as [number, number, number, number]
  requireValue(
    svgNumber(x * sx + tx) < svgNumber((x + width) * sx + tx) &&
    svgNumber(y * sy + ty) < svgNumber((y + height) * sy + ty),
    'SVG collapsed source placement',
  )
}

interface Outline { minX: number; minY: number; maxX: number; maxY: number }

function emptyOutline(): Outline {
  return { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity }
}

function includePoint(outline: Outline, x: number, y: number, radius: number) {
  outline.minX = Math.min(outline.minX, x - radius)
  outline.minY = Math.min(outline.minY, y - radius)
  outline.maxX = Math.max(outline.maxX, x + radius)
  outline.maxY = Math.max(outline.maxY, y + radius)
}

function paddedRect({ minX, minY, maxX, maxY }: Outline, padding: number): Rect {
  return { x: minX - padding, y: minY - padding, width: maxX - minX + 2 * padding, height: maxY - minY + 2 * padding }
}

function rotation(angle: number): readonly [cos: number, sin: number] {
  switch (angle) {
    case -90: case 270: return [0, -1]
    case 0: return [1, 0]
    case 90: return [0, 1]
    case 180: return [-1, 0]
    default: return [Math.cos(angle * Math.PI / 180), Math.sin(angle * Math.PI / 180)]
  }
}

function minimumFloat32Step(value: number) {
  return Math.max(2 ** -149, 2 ** (Math.floor(Math.log2(Math.fround(value))) - 23))
}

function checkRepeatSpacing(lastAnchor: number, step: number) {
  // Use the coarsest precision along the shaft to rule out coincident successive marks.
  requireValue(step >= minimumFloat32Step(lastAnchor) && Math.fround(lastAnchor - step) < Math.fround(lastAnchor),
    'SVG collapsed symbol spacing')
}

export function windBarbGeometry(data: WindBarbData): WindBarbGeometry {
  checkObject(data, 'data')
  const { inputKind } = data
  requireValue(inputKind === 'record' || inputKind === 'source-example', 'inputKind')
  const style = readStyle(data.style)
  const record = readRecord(data.record)
  const fromBearingDegrees = record?.fromBearingDegrees == null ? null : normalizeBearing(record.fromBearingDegrees)
  let drawingBearing = fromBearingDegrees
  let viewport: WindBarbSourceViewport | null = null
  let declaredSpeedKnots: number | undefined
  if (inputKind === 'source-example') {
    requireValue(record !== null, 'source-example record')
    checkObject(data.sourcePose, 'sourcePose')
    const { fromPageBearingDegrees, encodedSpeedKnots } = data.sourcePose
    requireValue(fromPageBearingDegrees === null || Number.isFinite(fromPageBearingDegrees), 'sourcePose.fromPageBearingDegrees')
    requireValue(encodedSpeedKnots === undefined ||
      (Number.isSafeInteger(encodedSpeedKnots) && encodedSpeedKnots >= 0 && encodedSpeedKnots % 5 === 0),
      'sourcePose.encodedSpeedKnots')
    drawingBearing = fromPageBearingDegrees === null ? null : normalizeBearing(fromPageBearingDegrees)
    declaredSpeedKnots = encodedSpeedKnots
    viewport = readViewport(data.sourceViewport)
  } else {
    requireValue(data.sourcePose === null && data.sourceViewport === null, 'record source fields')
  }

  const speedKnots = record?.speedKnots ?? null
  const drawingSpeedKnots = declaredSpeedKnots ?? speedKnots
  // Positive half intervals round upward. Keep the recorded value independent of the 5-knot glyph code.
  const bins = drawingSpeedKnots === null ? null : Math.round(drawingSpeedKnots / 5)
  requireValue(bins === null || Number.isSafeInteger(bins), 'speed quantization')
  const counts: Counts | null = bins === null ? null : {
    flags: Math.floor(bins / 10), fullFeathers: Math.floor((bins % 10) / 2), halfFeathers: bins % 2,
  }
  const quantizedSpeedKnots = bins === null ? null : bins * 5
  const residualKnots = speedKnots === null || quantizedSpeedKnots === null ? null : speedKnots - quantizedSpeedKnots
  const state: State = bins === null ? 'unknown' : bins === 0 ? 'calm' : drawingBearing === null ? 'unknown-direction' : 'known'
  const drawingFromBearingDegrees = state === 'known' ? drawingBearing : null
  const flowToPageBearingDegrees = drawingFromBearingDegrees === null ? null : normalizeBearing(drawingFromBearingDegrees + 180)
  const angle = drawingFromBearingDegrees === null ? null : projectFieldArrow(drawingFromBearingDegrees, 0, false).angle
  const [cos, sin] = rotation(angle ?? 0)
  const localOutline = emptyOutline()
  const rotatedOutline = emptyOutline()
  const add = (x: number, y: number, radius = 0) => {
    svgLength(x)
    svgLength(y)
    includePoint(localOutline, x, y, radius)
    includePoint(rotatedOutline, cos * x - sin * y, sin * x + cos * y, radius)
  }

  let shaft: Segment | null = null
  const flags: Pennant[] = []
  const feathers: Feather[] = []
  const calmRings: CalmRing[] = []
  const {
    shaftLength, shaftWidth, featherWidth, fullFeatherAxial, fullFeatherCross, halfFeatherAxial,
    halfFeatherCross, featherSpacing, loneHalfFeatherInset, flagAxial, flagCross, flagFeatherGap,
    edgeSoftness, padding,
  } = style
  const featherSide = style.featherSide === 'flipped' ? -1 : 1
  let flagStep = 0
  let firstFeather = 0
  if (state === 'calm') {
    for (const slot of [0, 1] as const) {
      const r = style.calmRadii[slot]
      const strokeWidth = style.calmWidths[slot]
      add(0, 0, r + strokeWidth / 2)
      calmRings.push({ r, strokeWidth })
    }
  } else if (state === 'known' && counts) {
    const featherCount = counts.fullFeathers + counts.halfFeathers
    flagStep = flagAxial + flagFeatherGap
    const firstFeatherInset = featherCount === 0 ? 0 : counts.flags * flagStep +
      (counts.flags === 0 && counts.fullFeathers === 0 ? loneHalfFeatherInset : 0)
    const lastFeatherInset = featherCount === 0 ? 0 : firstFeatherInset + (featherCount - 1) * featherSpacing
    const lastFlagStart = counts.flags === 0 ? 0 : (counts.flags - 1) * flagStep + flagAxial
    const requiredInset = Math.max(lastFlagStart, lastFeatherInset)
    // Extend only if a symbol would reach the plain measurement tip.
    const length = requiredInset < shaftLength ? shaftLength
      : requiredInset + Math.max(shaftWidth, featherSpacing, minimumFloat32Step(requiredInset))
    add(0, 0, shaftWidth / 2)
    add(length, 0, shaftWidth / 2)
    shaft = { x1: 0, y1: 0, x2: length, y2: 0 }
    if (counts.flags > 0) {
      checkRepeatSpacing(length, flagAxial)
      for (const anchor of [length, length - (counts.flags - 1) * flagStep]) {
        add(anchor - flagAxial, 0)
        add(anchor, 0)
        add(anchor, featherSide * flagCross)
      }
    }
    firstFeather = length - firstFeatherInset
    if (featherCount > 1) checkRepeatSpacing(firstFeather, featherSpacing)
    if (counts.flags > 0 && featherCount > 0 && flagFeatherGap > 0) {
      checkRepeatSpacing(length - lastFlagStart, flagFeatherGap)
    }
    const addFeather = (anchor: number, axial: number, cross: number) => {
      add(anchor, 0, featherWidth / 2)
      add(anchor + axial, featherSide * cross, featherWidth / 2)
    }
    if (counts.fullFeathers > 0) {
      addFeather(firstFeather, fullFeatherAxial, fullFeatherCross)
      addFeather(firstFeather - (counts.fullFeathers - 1) * featherSpacing, fullFeatherAxial, fullFeatherCross)
    }
    if (counts.halfFeathers > 0) {
      addFeather(firstFeather - counts.fullFeathers * featherSpacing, halfFeatherAxial, halfFeatherCross)
    }
  }

  const painted = state === 'calm' || shaft !== null
  const blurPad = 4 * edgeSoftness
  const filterBounds = painted && edgeSoftness > 0 ? paddedRect(localOutline, blurPad) : null
  if (painted) {
    checkRect(paddedRect(localOutline, 0))
    if (filterBounds) checkRect(filterBounds)
    if (viewport) checkPlacedRect(paddedRect(rotatedOutline, 0), viewport.transform)
  }
  const bounds = viewport ? { x: 0, y: 0, width: viewport.frame[0], height: viewport.frame[1] }
    : painted ? paddedRect(rotatedOutline, blurPad + padding)
    : { x: -padding, y: -padding, width: 1 + 2 * padding, height: 1 + 2 * padding }
  checkRect(bounds)

  // Check geometry from the extreme symbols before allocating the speed-derived arrays.
  if (shaft && counts) {
    for (let index = 0; index < counts.flags; index++) {
      const anchor = shaft.x2 - index * flagStep
      flags.push([[anchor - flagAxial, 0], [anchor, 0], [anchor, featherSide * flagCross]])
    }
    for (let index = 0; index < counts.fullFeathers + counts.halfFeathers; index++) {
      const x1 = firstFeather - index * featherSpacing
      const full = index < counts.fullFeathers
      feathers.push({
        kind: full ? 'full' : 'half', x1, y1: 0,
        x2: x1 + (full ? fullFeatherAxial : halfFeatherAxial), y2: featherSide * (full ? fullFeatherCross : halfFeatherCross),
      })
    }
  }

  return {
    inputKind, state, recordId: record?.id ?? null, speedKnots, quantizedSpeedKnots, residualKnots,
    fromBearingDegrees, drawingFromBearingDegrees, flowToPageBearingDegrees, counts, angle, style,
    bounds, viewBox: `${bounds.x} ${bounds.y} ${bounds.width} ${bounds.height}`, filterBounds,
    transform: viewport?.transform ?? null, clipToFrame: viewport !== null, shaft, feathers, flags, calmRings,
  }
}

export function windBarbWithRecord(template: WindBarbData, record: WindBarbRecord | null): WindBarbRawData {
  checkObject(template, 'template')
  const raw: WindBarbRawData = {
    inputKind: 'record', record: readRecord(record), style: readStyle(template.style),
    sourcePose: null, sourceViewport: null,
  }
  windBarbGeometry(raw)
  return raw
}
