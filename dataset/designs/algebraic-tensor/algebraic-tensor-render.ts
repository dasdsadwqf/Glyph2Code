import { toRaw } from 'vue'
import {
  algebraicTensorGeometry, algebraicTensorPoint, algebraicTensorRotation,
  type AlgebraicTensorData, type AlgebraicTensorGeometry,
} from './algebraic-tensor.ts'
import { frontSurface, type RasterVertex } from '../_shared/surface-raster.ts'
import { surface, type Vec3 } from '../_shared/tensor.ts'

type RasterFrame = NonNullable<AlgebraicTensorGeometry['rasterFrame']>
export type AlgebraicTensorEncoder = (frame: RasterFrame, paint: (pixels: Uint8ClampedArray) => void) => string
export type PreparedAlgebraicTensorRender = Readonly<{ geometry: AlgebraicTensorGeometry; nativeHref: string | null }>

const preparedByInput = new WeakMap<AlgebraicTensorData, {
  signature: string
  encode: AlgebraicTensorEncoder
  snapshot: PreparedAlgebraicTensorRender
}>()

const dot = (a: Vec3, b: Vec3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]
const subtract = (a: Vec3, b: Vec3): Vec3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const cross = (a: Vec3, b: Vec3): Vec3 => [
  a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0],
]
function normalized([x, y, z]: Vec3): Vec3 {
  const scale = Math.max(Math.abs(x), Math.abs(y), Math.abs(z)) || 1
  const length = Math.hypot(x / scale, y / scale, z / scale) || 1
  return [x / scale / length, y / scale / length, z / scale / length]
}

export function algebraicTensorMesh(geometry: AlgebraicTensorGeometry) {
  const { surface: primitive, view } = geometry
  if (!primitive || geometry.state !== 'ready') return { vertices: [], triangles: [] }
  const points: Vec3[] = []
  const smoothNormals: [number, number, number][] = []
  const triangles: number[][] = []
  const indices = new Map<string, number>()
  const index = (point: Vec3) => {
    const key = point.join(',')
    const found = indices.get(key)
    if (found !== undefined) return found
    const id = points.length
    indices.set(key, id)
    points.push(point)
    smoothNormals.push([0, 0, 0])
    return id
  }
  for (const face of surface(primitive.alpha, primitive.beta)) {
    const [a, ...others] = face.map(index)
    for (let i = 1; i < others.length; i++) {
      const b = others[i - 1], c = others[i]
      const n = cross(subtract(points[b], points[a]), subtract(points[c], points[a]))
      const direction = dot(n, points[a]) < 0 ? -1 : 1
      for (const id of [a, b, c]) {
        const normal = smoothNormals[id]
        normal[0] += direction * n[0]
        normal[1] += direction * n[1]
        normal[2] += direction * n[2]
      }
      triangles.push([a, b, c])
    }
  }
  const [a, b, c] = primitive.axes
  const minimum = Math.min(a, b, c)
  const pixels = view.pixelsPerUnit
  const scaled = { ...primitive, axes: [a * pixels, b * pixels, c * pixels] as Vec3 }
  const maxPixelAxis = Math.max(...scaled.axes)
  const [cx, cy] = view.center
  const extent = maxPixelAxis + Math.max(Math.abs(cx), Math.abs(cy))
  if (!scaled.axes.every(axis => axis > 0) || !Number.isFinite(64 * extent * extent)) {
    throw new Error('Invalid algebraic tensor projected extent')
  }
  // The inverse scale transforms normals under each branch's axis scaling.
  // Applying the same rigid rotations leaves them in the light's camera space.
  const normals = { ...primitive, axes: [minimum / a, minimum / b, minimum / c] as Vec3 }
  const camera = algebraicTensorRotation(view.camera)
  const light = normalized(view.light)
  const vertices = points.map((point, i): RasterVertex => {
    const [x, y, z] = camera(algebraicTensorPoint(scaled, point))
    const normal = normalized(camera(algebraicTensorPoint(normals, smoothNormals[i])))
    const brightness = Math.max(0, Math.min(1, dot(normal, light)))
    return [cx + x, cy - y, z / maxPixelAxis, brightness]
  })
  return { vertices, triangles }
}

function paintSurface(geometry: AlgebraicTensorGeometry, frame: RasterFrame, pixels: Uint8ClampedArray) {
  const { width, height } = frame
  const { vertices, triangles } = algebraicTensorMesh(geometry)
  const { depth, brightness } = frontSurface(vertices, triangles, width, height)
  const { ambient, diffuse, specular } = geometry.view
  for (let i = 0; i < depth.length; i++) {
    if (depth[i] === -Infinity) continue
    const b = brightness[i]
    const shade = ambient + diffuse * b + specular * b ** 20
    const offset = i * 4
    pixels[offset] = pixels[offset + 1] = pixels[offset + 2] = shade
    pixels[offset + 3] = 255
  }
}

function paintSourceSphere(geometry: AlgebraicTensorGeometry, frame: RasterFrame, pixels: Uint8ClampedArray) {
  const profile = geometry.sourceSphere!
  const { center: [cx, cy], pixelsPerUnit } = geometry.view
  const [referenceAxis] = geometry.surface!.axes
  const baseRadius = pixelsPerUnit * referenceAxis
  const clamp = (value: number, upper: number) => Math.max(0, Math.min(value, upper))
  const [lightX, lightY, lightZ] = profile.lightTerms
  const [rc, rs] = profile.radialCorrection
  const [rimX, rimY] = profile.rimFirstOrder
  const [rimXX, rimXY] = profile.rimSecondOrder
  for (let y = 0; y < frame.height; y++) {
    const dy = cy - y - .5
    for (let x = 0; x < frame.width; x++) {
      const dx = x + .5 - cx
      const angle = Math.atan2(dy, dx)
      const c = Math.cos(angle), s = Math.sin(angle)
      const c2 = Math.cos(2 * angle), s2 = Math.sin(2 * angle)
      const radius = baseRadius + rc * c2 + rs * s2
      const distance = Math.hypot(dx, dy)
      const inside = radius - distance
      const edge = clamp(.5 + inside / profile.edgeWidth, 1)
      const offset = (y * frame.width + x) * 4
      if (edge === 0) {
        pixels[offset] = pixels[offset + 1] = pixels[offset + 2] = pixels[offset + 3] = 255
        continue
      }
      const coverage = edge ** 2 * (3 - 2 * edge)
      const rim = profile.rim + rimX * c + rimY * s + rimXX * c2 + rimXY * s2
      const radial = distance / radius
      const z = Math.sqrt(Math.max(0, (1 - radial) * (1 + radial)))
      const light = clamp(profile.ambient + lightX * dx / radius + lightY * dy / radius + lightZ * z, 255)
      const attenuate = 1 / (1 + Math.exp(-(inside - rim) / profile.rimSoftness))
      const shade = 255 * (1 - coverage) + coverage * light * attenuate
      pixels[offset] = pixels[offset + 1] = pixels[offset + 2] = shade
      pixels[offset + 3] = 255
    }
  }
}

const browserPng: AlgebraicTensorEncoder = ({ width, height }, paint) => {
  if (typeof document === 'undefined') throw new Error('Algebraic tensor glyph requires Canvas')
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  if (canvas.width !== width || canvas.height !== height) throw new Error('Invalid algebraic tensor glyph canvas dimensions')
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Cannot create Canvas 2D context for the algebraic tensor glyph')
  const image = context.createImageData(width, height)
  paint(image.data)
  context.putImageData(image, 0, 0)
  return canvas.toDataURL('image/png')
}

function freezeGenerated<T>(value: T): T {
  if (value !== null && typeof value === 'object') {
    for (const child of Object.values(value)) freezeGenerated(child)
    Object.freeze(value)
  }
  return value
}

/** Keep geometry, viewport and encoded surface in the same successful snapshot. */
export function prepareAlgebraicTensorRender(
  data: AlgebraicTensorData, encode: AlgebraicTensorEncoder = browserPng,
): PreparedAlgebraicTensorRender {
  const geometry = algebraicTensorGeometry(data)
  const signature = JSON.stringify(geometry)
  const key = toRaw(data)
  const previous = preparedByInput.get(key)
  if (previous?.signature === signature && previous.encode === encode) return previous.snapshot
  const frame = geometry.rasterFrame
  const paint = geometry.sourceSphere ? paintSourceSphere : paintSurface
  const nativeHref = frame ? encode(frame, pixels => paint(geometry, frame, pixels)) : null
  if (frame && !/^data:image\/png;base64,.+/.test(nativeHref ?? '')) {
    throw new Error('Algebraic tensor glyph PNG encoding failed')
  }
  const snapshot = Object.freeze({ geometry: freezeGenerated(geometry), nativeHref })
  preparedByInput.set(key, { signature, encode, snapshot })
  return snapshot
}
