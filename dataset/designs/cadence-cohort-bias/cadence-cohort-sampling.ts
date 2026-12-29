import type { cohortBiasGeometry } from './cohort-bias-glyph.ts'

type Geometry = ReturnType<typeof cohortBiasGeometry>
type Point = readonly [number, number]
type RGB = readonly [number, number, number]
type CirclePaint = {center: Point; outer: number; inner: number; color: RGB}
type Layers = {showDisk: boolean; showOutline: boolean}

export interface CadencePublicationSampling {
  firstLayer: 'disk' | 'outline'
}

const subpixels = 16
const sampleCount = subpixels * subpixels
const maximumSampledPixels = 65_536

function swatch(value: string): RGB {
  return [Number.parseInt(value.slice(1, 3), 16), Number.parseInt(value.slice(3, 5), 16),
    Number.parseInt(value.slice(5, 7), 16)]
}

function nearestAxisDistance(from: number, to: number) {
  return from <= 0 && to >= 0 ? 0 : Math.min(Math.abs(from), Math.abs(to))
}

function coverage(x: number, y: number, shape: CirclePaint) {
  const left = x - shape.center[0], top = y - shape.center[1]
  const right = left + 1, bottom = top + 1
  const near = nearestAxisDistance(left, right) ** 2 + nearestAxisDistance(top, bottom) ** 2
  const far = Math.max(Math.abs(left), Math.abs(right)) ** 2 + Math.max(Math.abs(top), Math.abs(bottom)) ** 2
  const outer = shape.outer ** 2, inner = shape.inner ** 2
  if (near > outer || far < inner) return 0
  if (near >= inner && far <= outer) return 1

  let covered = 0
  for (let row = 0; row < subpixels; row++) {
    const dy = (top + (row + .5) / subpixels) ** 2
    for (let column = 0; column < subpixels; column++) {
      const squareDistance = (left + (column + .5) / subpixels) ** 2 + dy
      if (squareDistance >= inner && squareDistance <= outer) covered++
    }
  }
  return covered / sampleCount
}

function composite(
  target: Uint8ClampedArray, width: number, height: number, shape: CirclePaint,
) {
  const [cx, cy] = shape.center
  const xStart = Math.max(0, Math.floor(cx - shape.outer))
  const yStart = Math.max(0, Math.floor(cy - shape.outer))
  const xEnd = Math.min(width, Math.ceil(cx + shape.outer))
  const yEnd = Math.min(height, Math.ceil(cy + shape.outer))
  for (let y = yStart; y < yEnd; y++) {
    for (let x = xStart; x < xEnd; x++) {
      const alpha = coverage(x, y, shape)
      if (alpha === 0) continue
      const pixel = (y * width + x) * 4
      for (let channel = 0; channel < 3; channel++) {
        target[pixel + channel] = target[pixel + channel] * (1 - alpha) + shape.color[channel] * alpha
      }
    }
  }
}

export function sampleCadencePublication(
  geometry: Geometry, sampling: CadencePublicationSampling, visible: Layers = {showDisk: true, showOutline: true},
) {
  const [width, height] = geometry.frame
  if (geometry.inputKind !== 'display-proxy' || !sampling || typeof sampling !== 'object' ||
      !['disk', 'outline'].includes(sampling.firstLayer) || Object.keys(sampling).length !== 1 ||
      !Number.isSafeInteger(width) || !Number.isSafeInteger(height) || width < 1 || height < 1 ||
      width * height > maximumSampledPixels || typeof visible.showDisk !== 'boolean' || typeof visible.showOutline !== 'boolean') {
    throw new Error('Invalid Cadence source sampling parameters.')
  }
  const {outline} = geometry
  const disk: CirclePaint | null = visible.showDisk && geometry.diskRadius !== null && geometry.diskRadius > 0
    ? {center: geometry.center, outer: geometry.diskRadius, inner: 0, color: swatch(geometry.diskColor)} : null
  const stroke: CirclePaint | null = visible.showOutline ? {
    center: outline.center, outer: outline.radius + outline.width / 2,
    inner: Math.max(0, outline.radius - outline.width / 2), color: swatch(outline.color),
  } : null
  const pixels = new Uint8ClampedArray(width * height * 4).fill(255)
  for (const layer of sampling.firstLayer === 'disk' ? [disk, stroke] : [stroke, disk]) {
    if (layer) composite(pixels, width, height, layer)
  }
  return {width, height, pixels}
}

export function paintCadencePublication(
  canvas: HTMLCanvasElement, sample: ReturnType<typeof sampleCadencePublication>,
) {
  const context = canvas.getContext('2d', {alpha: false})
  if (!context) throw new Error('Cadence source canvas unavailable.')
  if (canvas.width !== sample.width) canvas.width = sample.width
  if (canvas.height !== sample.height) canvas.height = sample.height
  const image = context.createImageData(sample.width, sample.height)
  image.data.set(sample.pixels)
  context.putImageData(image, 0, 0)
}
