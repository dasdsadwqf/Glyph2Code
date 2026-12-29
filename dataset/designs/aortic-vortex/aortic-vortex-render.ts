import { toRaw } from 'vue'
import computerModern from './aortic-computer-modern-numerals.json' with { type: 'json' }
import {
  aorticVortexGeometry, sampleAorticVortexPixel, type AorticVortexData, type AorticVortexGeometry,
} from './aortic-vortex.ts'

type RasterFrame = AorticVortexGeometry['rasterFrame']
export type AorticVortexEncoder = (frame: RasterFrame, paint: (pixels: Uint8ClampedArray) => void) => string
export type PreparedAorticVortexRender = Readonly<{
  geometry: AorticVortexGeometry; imageFrame: RasterFrame; nativeHref: string
}>
export type AorticVortexRenderResult = Readonly<{ snapshot: PreparedAorticVortexRender | null; error: string }>

const preparedByInput = new WeakMap<AorticVortexData, {
  signature: string
  encode: AorticVortexEncoder
  snapshot: PreparedAorticVortexRender
}>()

function normalCdf(value: number) {
  const scale = 1 / (1 + .2316419 * Math.abs(value))
  const tail = Math.exp(-value * value / 2) / Math.sqrt(2 * Math.PI) *
    scale * (.31938153 + scale * (-.356563782 + scale * (1.781477937 + scale * (-1.821255978 + 1.330274429 * scale))))
  return value >= 0 ? 1 - tail : tail
}

function guidePainter(geometry: AorticVortexGeometry) {
  const ink = geometry.sourceGuideInk
  if (!ink) return undefined
  const directions = geometry.guides.map(({ from, to }) => {
    const dx = to[0] - from[0], dy = to[1] - from[1]
    const length = Math.hypot(dx, dy)
    return { x: from[0], y: from[1], dx: dx / length, dy: dy / length, length }
  }).filter(guide => guide.length > 0)
  const half = ink.width / 2
  return (x: number, y: number) => {
    let transmission = 1
    for (const guide of directions) {
      const dx = x - guide.x, dy = y - guide.y
      const along = Math.max(0, Math.min(guide.length, dx * guide.dx + dy * guide.dy))
      const distance = Math.hypot(dx - along * guide.dx, dy - along * guide.dy)
      if (distance <= half + 6 * ink.softness) {
        const alpha = normalCdf((distance + half) / ink.softness) - normalCdf((distance - half) / ink.softness)
        transmission *= 1 - alpha
      }
    }
    return transmission
  }
}

function paintField(geometry: AorticVortexGeometry, pixels: Uint8ClampedArray) {
  const { width, height } = geometry.rasterFrame
  const [frameWidth, frameHeight] = geometry.layout.frame
  const [cx, cy] = geometry.layout.center
  const { radius } = geometry.layout
  const { palette, unknownFill } = geometry.style
  const rim = geometry.sourceRim
  const guides = guidePainter(geometry)
  const guideTone = geometry.sourceGuideInk?.tone ?? 0
  const stepX = frameWidth / width
  const stepY = frameHeight / height
  for (let y = 0; y < height; y++) {
    const localY = (y + 0.5) * stepY
    for (let x = 0; x < width; x++) {
      let sampleX = (x + 0.5) * stepX, sampleY = localY
      let opacity = 1, shade = 1
      if (rim) {
        const dx = sampleX - cx, dy = sampleY - cy
        const distance = Math.hypot(dx, dy)
        const offsetFromRim = distance - radius
        // Emit a darkened field over the crop background. Alpha is the combined field and ink weight.
        opacity = 1 / (1 + Math.exp((offsetFromRim - rim.backgroundEdge[0]) / rim.backgroundEdge[1]))
        if (opacity < .5 / 255) continue
        const fieldWeight = 1 / (1 + Math.exp((offsetFromRim - rim.colorEdge[0]) / rim.colorEdge[1]))
        shade = Math.min(1, fieldWeight / opacity)
        if (distance > radius) {
          const inside = radius * (1 - Number.EPSILON) / distance
          sampleX = cx + dx * inside
          sampleY = cy + dy * inside
        }
      }
      const value = sampleAorticVortexPixel(geometry, sampleX, sampleY)
      if (value === undefined) continue
      const offset = (y * width + x) * 4
      const transmission = guides?.((x + 0.5) * stepX, localY) ?? 1
      const fieldWeight = shade * transmission
      const ink = shade * guideTone * (1 - transmission)
      if (value === null) {
        for (let channel = 0; channel < 3; channel++) pixels[offset + channel] = fieldWeight * unknownFill[channel] + ink
      } else {
        let upper = 1
        while (upper < palette.length - 1 && value > palette[upper].value) upper++
        const a = palette[upper - 1]
        const b = palette[upper]
        const weight = (value - a.value) / (b.value - a.value)
        for (let channel = 0; channel < 3; channel++) {
          pixels[offset + channel] = fieldWeight * (a.rgb[channel] + (b.rgb[channel] - a.rgb[channel]) * weight) + ink
        }
      }
      pixels[offset + 3] = 255 * opacity
    }
  }
}

function paintOpticalLabel(geometry: AorticVortexGeometry, native: Uint8ClampedArray) {
  const label = geometry.sourceLabel
  const optical = label?.optical
  if (!label || !optical) return
  const { width, height } = geometry.rasterFrame
  const [baselineX, baselineY] = optical.baseline
  const [emX, emY] = optical.em
  const digits = String(label.value)
  const outlines = optical.typeface === 'computer-modern'
    ? Array.from(digits, digit => new Path2D(computerModern.digits[digit as keyof typeof computerModern.digits]))
    : null
  const haloMargin = Math.max(optical.halo, Math.abs(optical.stroke)) / 20
  const left = Math.max(0, Math.floor(baselineX - (.25 + haloMargin) * emX))
  const top = Math.max(0, Math.floor(baselineY - (1 + haloMargin) * emY))
  const right = Math.min(width, Math.ceil(baselineX + (digits.length - 1) * optical.advance + (1 + haloMargin) * emX))
  const bottom = Math.min(height, Math.ceil(baselineY + (.5 + haloMargin) * emY))
  if (left >= right || top >= bottom) return

  // Area sampling the normal font before publication enlargement preserves the
  // soft edges of the original, rather than painting a sharp output-scale label.
  const scale = 4
  const maskWidth = (right - left) * scale
  const maskHeight = (bottom - top) * scale
  const mask = (expansion: number) => {
    const canvas = document.createElement('canvas')
    canvas.width = maskWidth
    canvas.height = maskHeight
    const ctx = canvas.getContext('2d', { willReadFrequently: true })
    if (!ctx) throw new Error('Aortic vortex labels require Canvas 2D')
    ctx.setTransform(scale * emX / 20, 0, 0, scale * emY / 20,
      (baselineX - left) * scale, (baselineY - top) * scale)
    ctx.font = '20px "Times New Roman", serif'
    ctx.lineJoin = 'round'
    const draw = (method: 'fillText' | 'strokeText') => {
      for (const [i, digit] of Array.from(digits).entries()) {
        const x = i * optical.advance * 20 / emX
        if (outlines) {
          ctx.save()
          ctx.translate(x, 0)
          if (method === 'fillText') ctx.fill(outlines[i]!)
          else ctx.stroke(outlines[i]!)
          ctx.restore()
        } else {
          ctx[method](digit, x, 0)
        }
      }
    }
    if (expansion > 0) {
      ctx.lineWidth = 2 * expansion
      draw('strokeText')
    }
    draw('fillText')
    if (expansion < 0) {
      ctx.globalCompositeOperation = 'destination-out'
      ctx.lineWidth = -2 * expansion
      draw('strokeText')
    }
    return ctx.getImageData(0, 0, maskWidth, maskHeight).data
  }
  const halo = mask(optical.halo)
  const core = mask(optical.stroke)
  for (let y = top; y < bottom; y++) {
    for (let x = left; x < right; x++) {
      let ink = 0, white = 0
      for (let j = 0; j < scale; j++) {
        for (let i = 0; i < scale; i++) {
          const a = 4 * (((y - top) * scale + j) * maskWidth + (x - left) * scale + i) + 3
          const coverage = core[a] / 255
          ink += coverage
          white += (1 - coverage) * halo[a] / 255
        }
      }
      const opacity = (ink + white) / (scale * scale)
      if (opacity <= 0) continue
      const offset = (y * width + x) * 4
      const covered = native[offset + 3] / 255 * (1 - opacity)
      const overall = opacity + covered
      const light = (ink * label.ink + white * 255) / (scale * scale)
      for (let channel = 0; channel < 3; channel++)
        native[offset + channel] = (light + native[offset + channel] * covered) / overall
      native[offset + 3] = overall * 255
    }
  }
}

function paintRegisteredField(geometry: AorticVortexGeometry, pixels: Uint8ClampedArray) {
  const { width, height } = geometry.rasterFrame
  const output = geometry.bounds
  const { x: [sx, ox], y: [sy, oy] } = geometry.sourcePublicationSampling!
  const native = new Uint8ClampedArray(width * height * 4)
  paintField(geometry, native)
  paintOpticalLabel(geometry, native)
  // The publication selects the single containing source cell at each pixel center.
  const columns = Array.from({ length: output.width }, (_, x) => Math.floor((x + .5 - ox) / sx))
  for (let y = 0; y < output.height; y++) {
    const sourceY = Math.floor((y + .5 - oy) / sy)
    if (sourceY < 0 || sourceY >= height) continue
    for (let x = 0; x < output.width; x++) {
      const sourceX = columns[x]
      if (sourceX < 0 || sourceX >= width) continue
      const from = (sourceY * width + sourceX) * 4
      const to = (y * output.width + x) * 4
      for (let channel = 0; channel < 4; channel++) pixels[to + channel] = native[from + channel]
    }
  }
}

const browserPng: AorticVortexEncoder = ({ width, height }, paint) => {
  if (typeof document === 'undefined') throw new Error('Aortic vortex glyph requires Canvas')
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  if (canvas.width !== width || canvas.height !== height) throw new Error('Invalid aortic vortex canvas dimensions')
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Cannot create Canvas 2D context for aortic vortex glyph')
  const image = context.createImageData(width, height)
  paint(image.data)
  context.putImageData(image, 0, 0)
  return canvas.toDataURL('image/png')
}

function freezeGenerated<T>(value: T): T {
  if (value !== null && typeof value === 'object' && !Object.isFrozen(value)) {
    for (const child of Object.values(value)) freezeGenerated(child)
    Object.freeze(value)
  }
  return value
}

/** Gallery preflight and the mounted glyph share a complete, successfully encoded snapshot. */
export function prepareAorticVortexRender(
  data: AorticVortexData, encode: AorticVortexEncoder = browserPng,
): PreparedAorticVortexRender {
  const geometry = aorticVortexGeometry(data)
  const signature = JSON.stringify(geometry)
  const key = toRaw(data)
  const previous = preparedByInput.get(key)
  if (previous?.signature === signature && previous.encode === encode) return previous.snapshot
  const registered = geometry.sourcePublicationSampling !== undefined
  const imageFrame = registered ? geometry.bounds : geometry.rasterFrame
  const painter = registered ? paintRegisteredField : paintField
  const nativeHref = encode(imageFrame, pixels => painter(geometry, pixels))
  if (!/^data:image\/png;base64,.+/.test(nativeHref)) throw new Error('Aortic vortex PNG encoding failed')

  const snapshot = Object.freeze({ geometry: freezeGenerated(geometry), imageFrame, nativeHref })
  preparedByInput.set(key, { signature, encode, snapshot })
  return snapshot
}

export function resolveAorticVortexRender(
  data: AorticVortexData, previous?: AorticVortexRenderResult, encode?: AorticVortexEncoder,
): AorticVortexRenderResult {
  try {
    return { snapshot: prepareAorticVortexRender(data, encode), error: '' }
  } catch (error) {
    return { snapshot: previous?.snapshot ?? null, error: error instanceof Error ? error.message : String(error) }
  }
}
