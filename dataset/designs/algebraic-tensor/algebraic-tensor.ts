import { tensorCamera } from '../_shared/general-tensor-3d.ts'
import type { TensorPole, Vec3 } from '../_shared/tensor.ts'

type Vec2 = readonly [number, number]
type Axis = 0 | 1 | 2
type AxisOrder = readonly [Axis, Axis, Axis]
type ViewportTransform = readonly [number, number, number, number]
const identity: AxisOrder = [0, 1, 2]

export interface AlgebraicTensorRecord {
  id: string
  /** Semiaxes in the caller's eigenbasis, in physical units. */
  eigenvalues: Vec3 | null
  /** Yaw, pitch and roll in degrees, with the same convention as tensorCamera. */
  orientation: Vec3 | null
}

export interface AlgebraicTensorOptions {
  shape: 'ellipsoid' | 'superquadric'
  gamma: number
  operation: 'none' | 'tensor-scale' | 'glyph-scale'
  /** Factors in the caller's eigenbasis, before any eigenvalue reordering. */
  axisScale: Vec3
}

export interface AlgebraicTensorView {
  frame: Vec2
  center: Vec2
  pixelsPerUnit: number
  camera: Vec3
  /** Fixed direction in camera coordinates with y pointing upwards. */
  light: Vec3
  ambient: number
  diffuse: number
  specular: number
  background: string
}

/** Display calibration measured on the published sphere rather than a physical light record. */
export interface AlgebraicTensorSphereProfile {
  ambient: number
  lightTerms: Vec3
  edgeWidth: number
  radialCorrection: Vec2
  rim: number
  rimSoftness: number
  rimFirstOrder: Vec2
  rimSecondOrder: Vec2
}

export interface AlgebraicTensorPaperIsotropicResult {
  id: string
  construction: 'superquadric-after-scaling' | 'ellipsoid-under-either-order'
}

export interface AlgebraicTensorData {
  inputKind: 'record' | 'display-proxy'
  record: AlgebraicTensorRecord | null
  display: {
    id: string
    axes: Vec3
    alpha: number
    beta: number
    pole: TensorPole
    orientation: Vec3
  } | null
  options: AlgebraicTensorOptions
  view: AlgebraicTensorView
  sourceViewport: { frame: Vec2; transform: ViewportTransform; clipToFrame: true } | null
  sourceSphere?: AlgebraicTensorSphereProfile
  paperIsotropicResult?: AlgebraicTensorPaperIsotropicResult
}

export interface AlgebraicTensorSurface {
  axes: Vec3
  /** For each semiaxis, the corresponding index into the original eigenbasis. */
  axisOrder: AxisOrder
  alpha: number
  beta: number
  pole: TensorPole
  orientation: Vec3
  linear: number | null
  planar: number | null
}

interface Bounds { x: number; y: number; width: number; height: number }

export interface AlgebraicTensorGeometry {
  inputKind: AlgebraicTensorData['inputKind']
  state: 'ready' | 'unknown' | 'zero' | 'degenerate'
  recordId: string | null
  displayId: string | null
  surface: AlgebraicTensorSurface | null
  viewBox: string
  bounds: Bounds
  rasterFrame: Bounds | null
  transform: ViewportTransform | null
  clipToFrame: boolean
  view: AlgebraicTensorView
  sourceSphere?: AlgebraicTensorSphereProfile
}

const finite = Number.isFinite
const positive = (value: number) => finite(value) && value > 0
const nonnegative = (value: number) => finite(value) && value >= 0
// Use the same Edge SVGLength and Chromium gfx::SizeF limits as metabolite-series.
const MAX_SVG_LENGTH = 33_554_428
const TRIVIAL_SVG_SIZE = 2 ** -20
const svgLength = (value: number) => finite(value) && Math.abs(value) <= MAX_SVG_LENGTH &&
  (value === 0 || Math.fround(value) !== 0)
const svgSize = (value: number) => svgLength(value) && Math.fround(value) > TRIVIAL_SVG_SIZE

function requireValue(valid: unknown, field: string): asserts valid {
  if (!valid) throw new Error(`Invalid algebraic tensor ${field}`)
}

const requireTuple = (value: readonly number[], length: number, field: string, predicate: (value: number) => boolean = finite) => {
  requireValue(Array.isArray(value) && value.length === length && Array.from(value).every(predicate), field)
}
const requireId = (value: string, field: string) => requireValue(typeof value === 'string' && value.trim().length > 0, field)

function copyView(view: AlgebraicTensorView): AlgebraicTensorView {
  requireValue(view, 'view')
  requireTuple(view.frame, 2, 'view.frame', value => Number.isSafeInteger(value) && svgSize(value))
  requireValue(Number.isSafeInteger(view.frame[0] * view.frame[1] * 4), 'view.frame pixel count')
  requireTuple(view.center, 2, 'view.center')
  requireValue(positive(view.pixelsPerUnit), 'view.pixelsPerUnit')
  requireTuple(view.camera, 3, 'view.camera')
  requireTuple(view.light, 3, 'view.light')
  requireValue(view.light.some(value => value !== 0), 'view.light direction')
  requireTuple([view.ambient, view.diffuse, view.specular], 3, 'view shading', value => nonnegative(value) && value <= 255)
  requireValue(typeof view.background === 'string' && /^#[0-9a-f]{6}$/i.test(view.background), 'view.background')
  return {
    frame: [...view.frame], center: [...view.center], pixelsPerUnit: view.pixelsPerUnit,
    camera: [...view.camera], light: [...view.light], ambient: view.ambient,
    diffuse: view.diffuse, specular: view.specular, background: view.background,
  }
}

function copyOptions(options: AlgebraicTensorOptions): AlgebraicTensorOptions {
  requireValue(options && ['ellipsoid', 'superquadric'].includes(options.shape), 'options.shape')
  requireValue(['none', 'tensor-scale', 'glyph-scale'].includes(options.operation), 'options.operation')
  requireValue(nonnegative(options.gamma), 'options.gamma')
  requireTuple(options.axisScale, 3, 'options.axisScale', positive)
  return { shape: options.shape, operation: options.operation, gamma: options.gamma, axisScale: [...options.axisScale] }
}

function copyRecord(record: AlgebraicTensorRecord): AlgebraicTensorRecord {
  requireValue(record, 'record')
  requireId(record.id, 'record.id')
  if (record.eigenvalues !== null) requireTuple(record.eigenvalues, 3, 'record.eigenvalues', nonnegative)
  if (record.orientation !== null) requireTuple(record.orientation, 3, 'record.orientation')
  return {
    id: record.id,
    eigenvalues: record.eigenvalues && [...record.eigenvalues],
    orientation: record.orientation && [...record.orientation],
  }
}

/** Bind a caller's record using only the explicit visualization options and view. */
export function algebraicTensorWithRecord(
  template: AlgebraicTensorData, record: AlgebraicTensorRecord | null,
  options = template.options, view = template.view,
): AlgebraicTensorData {
  return {
    inputKind: 'record', record: record === null ? null : copyRecord(record),
    display: null, options: copyOptions(options), view: copyView(view), sourceViewport: null,
  }
}

function scaleAxes(axes: Vec3, factors: Vec3): Vec3 {
  const scaled: Vec3 = [axes[0] * factors[0], axes[1] * factors[1], axes[2] * factors[2]]
  requireValue(scaled.every((value, axis) => finite(value) && (axes[axis] === 0 || value > 0)), 'scaled eigenvalue extent')
  return scaled
}

function tensorSurface(record: AlgebraicTensorRecord | null, options: AlgebraicTensorOptions): AlgebraicTensorSurface | null {
  if (!record?.eigenvalues || !record.orientation) return null
  const { eigenvalues, orientation } = record
  const scaleTensor = options.operation === 'tensor-scale'
  const scaleGlyph = options.operation === 'glyph-scale'
  const ellipsoid = options.shape === 'ellipsoid'
  const effective = scaleTensor || scaleGlyph ? scaleAxes(eigenvalues, options.axisScale) : eigenvalues
  const shapeValues = scaleTensor || ellipsoid ? effective : eigenvalues
  const axisOrder = [...identity].sort((a, b) => shapeValues[b] - shapeValues[a]) as [Axis, Axis, Axis]
  const [i, j, k] = axisOrder
  const axes: Vec3 = [effective[i], effective[j], effective[k]]
  const maximum = shapeValues[i]
  if (ellipsoid || maximum === 0) {
    return { axes, axisOrder, alpha: 1, beta: 1, pole: 'x', orientation, linear: null, planar: null }
  }
  // Scaling by the maximum here protects the trace computation. Physical axes
  // above retain their original units and are never normalized.
  const major = 1
  const middle = shapeValues[j] / maximum
  const minor = shapeValues[k] / maximum
  const trace = major + middle + minor
  const linear = (major - middle) / trace
  const planar = 2 * (middle - minor) / trace
  // Use the complements directly to preserve very small positive values near
  // the linear and planar anisotropy limits. Exact zero powers are singular.
  const linearComplement = (2 * middle + minor) / trace
  const planarComplement = (major - middle + 3 * minor) / trace
  const exponent = (value: number) => value ** options.gamma || Number.EPSILON
  return {
    axes, axisOrder, orientation, linear, planar,
    alpha: exponent(Math.max(linearComplement, planarComplement)),
    beta: exponent(Math.min(linearComplement, planarComplement)),
    pole: linear >= planar ? 'x' : 'z',
  }
}

function paperIsotropicSurface(data: AlgebraicTensorData, options: AlgebraicTensorOptions) {
  const result = data.paperIsotropicResult
  requireValue(result && data.inputKind === 'display-proxy' && data.display === null &&
    data.sourceViewport && data.sourceSphere, 'isotropic paper result binding')
  requireId(result.id, 'isotropic paper result id')
  const construction = options.shape === 'superquadric' ? 'superquadric-after-scaling' : 'ellipsoid-under-either-order'
  requireValue(result.construction === construction, 'isotropic paper construction')
  // Figure 4 reduces the largest eigenvalue to the two equal lower values.
  // Their absolute magnitude is unknown. Divide by that common value.
  const unit = 1
  return tensorSurface({ id: result.id, eigenvalues: [unit, unit, unit], orientation: [0, 0, 0] }, options)
}

function displaySurface(display: AlgebraicTensorData['display']): AlgebraicTensorSurface {
  requireValue(display, 'display-proxy parameters')
  requireId(display.id, 'display.id')
  requireTuple(display.axes, 3, 'display.axes', positive)
  requireTuple(display.orientation, 3, 'display.orientation')
  requireValue(positive(display.alpha) && positive(display.beta), 'display exponents')
  requireValue(display.pole === 'x' || display.pole === 'z', 'display.pole')
  return {
    axes: [...display.axes], axisOrder: [...identity], alpha: display.alpha, beta: display.beta,
    pole: display.pole, orientation: [...display.orientation], linear: null, planar: null,
  }
}

const frameBounds = ([width, height]: Vec2): Bounds => ({ x: 0, y: 0, width, height })

function hasSvgExtent(length: number, scale: number, offset: number) {
  const size = length * scale
  const end = offset + size
  return svgSize(size) && svgLength(end) && svgSize(Math.fround(end) - Math.fround(offset))
}

export function algebraicTensorGeometry(data: AlgebraicTensorData): AlgebraicTensorGeometry {
  requireValue(data && ['record', 'display-proxy'].includes(data.inputKind), 'inputKind')
  const { inputKind, sourceViewport } = data
  const options = copyOptions(data.options)
  const view = copyView(data.view)
  const isRecord = inputKind === 'record'
  requireValue(isRecord ? data.display === null && sourceViewport === null : data.record === null && options.operation === 'none',
    'record or display-proxy input binding')
  const record = data.record === null ? null : copyRecord(data.record)
  let surface: AlgebraicTensorSurface | null
  if (data.paperIsotropicResult !== undefined) {
    surface = paperIsotropicSurface(data, options)
  } else {
    surface = isRecord ? tensorSurface(record, options) : displaySurface(data.display)
  }
  const profile = data.sourceSphere
  let sourceSphere: AlgebraicTensorSphereProfile | undefined
  if (profile !== undefined) {
    requireValue(profile && !isRecord && sourceViewport && surface && surface.axes.every(axis => axis === 1) &&
      surface.alpha === 1 && surface.beta === 1 && view.background.toLowerCase() === '#ffffff',
    'source sphere geometry')
    const displayCoefficient = (value: number) => finite(value) && Math.abs(value) <= 1024
    requireTuple(profile.lightTerms, 3, 'source sphere light', displayCoefficient)
    requireTuple(profile.radialCorrection, 2, 'source sphere radial correction')
    requireTuple(profile.rimFirstOrder, 2, 'source sphere rim first order')
    requireTuple(profile.rimSecondOrder, 2, 'source sphere rim second order')
    requireValue(displayCoefficient(profile.ambient) && positive(profile.edgeWidth) && positive(profile.rimSoftness) &&
      nonnegative(profile.rim) && Math.max(profile.edgeWidth, profile.rim, profile.rimSoftness) <= view.pixelsPerUnit &&
      Math.hypot(...profile.radialCorrection) < view.pixelsPerUnit &&
      Math.hypot(...profile.rimFirstOrder) + Math.hypot(...profile.rimSecondOrder) <= profile.rim,
    'source sphere profile')
    sourceSphere = { ambient: profile.ambient, lightTerms: [...profile.lightTerms], edgeWidth: profile.edgeWidth,
      radialCorrection: [...profile.radialCorrection], rim: profile.rim, rimSoftness: profile.rimSoftness,
      rimFirstOrder: [...profile.rimFirstOrder], rimSecondOrder: [...profile.rimSecondOrder] }
  }
  const viewport = frameBounds(view.frame)
  let bounds = viewport
  let transform: ViewportTransform | null = null
  if (sourceViewport !== null) {
    requireTuple(sourceViewport.frame, 2, 'sourceViewport.frame', svgSize)
    requireTuple(sourceViewport.transform, 4, 'sourceViewport.transform', svgLength)
    const [sx, sy, tx, ty] = sourceViewport.transform
    requireValue(positive(sx) && positive(sy) && sourceViewport.clipToFrame === true, 'sourceViewport transform and clip')
    requireValue(hasSvgExtent(viewport.width, sx, tx) && hasSvgExtent(viewport.height, sy, ty), 'sourceViewport.extent')
    bounds = frameBounds(sourceViewport.frame)
    transform = [sx, sy, tx, ty]
  }
  const axes = surface?.axes ?? record?.eigenvalues
  const state = axes?.every(axis => axis === 0) ? 'zero' : axes?.some(axis => axis === 0) ? 'degenerate'
    : surface ? 'ready' : 'unknown'
  return {
    inputKind, state, surface, recordId: record?.id ?? null, displayId: data.paperIsotropicResult?.id ?? data.display?.id ?? null,
    bounds, viewBox: `0 0 ${bounds.width} ${bounds.height}`,
    rasterFrame: state === 'ready' ? viewport : null,
    transform, clipToFrame: sourceViewport !== null, view,
    ...(sourceSphere && { sourceSphere }),
  }
}

export function algebraicTensorRotation([yaw, pitch, roll]: Vec3) {
  return tensorCamera(yaw % 360, pitch % 360, roll % 360)
}

/** Apply the branch's pole convention, physical axes and eigenbasis before the camera transform. */
export function algebraicTensorPoint(surface: AlgebraicTensorSurface, point: Vec3): Vec3 {
  const { axes, axisOrder, pole, orientation } = surface
  const [x, y, z] = point
  const base = pole === 'z' ? [y, z, x] : point
  const eigenbasis: [number, number, number] = [0, 0, 0]
  axisOrder.forEach((axis, i) => { eigenbasis[axis] = axes[i] * base[i] })
  return algebraicTensorRotation(orientation)(eigenbasis)
}
