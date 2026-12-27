import { toRaw } from 'vue'
import { lifelinesGeometry, type LifeLinesData, type LifeLinesGeometry } from './lifelines.ts'

export type PreparedLifeLinesRender = Readonly<{ geometry: LifeLinesGeometry; nativeHref: string | null }>

const preparedByInput = new WeakMap<object, { signature: string; snapshot: PreparedLifeLinesRender }>()

function nativePng(geometry: LifeLinesGeometry) {
  const frame = geometry.nativeRasterFrame
  if (!frame) return null
  if (typeof document === 'undefined') throw new Error('LifeLines native-grid requires a browser canvas')
  const canvas = document.createElement('canvas')
  canvas.width = frame.width
  canvas.height = frame.height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('LifeLines native-grid canvas context unavailable')
  context.fillStyle = geometry.style.background
  context.fillRect(0, 0, frame.width, frame.height)
  for (const rect of geometry.rects) {
    context.fillStyle = rect.color
    context.fillRect(rect.x - frame.x, rect.y - frame.y, rect.width, rect.height)
  }
  const href = canvas.toDataURL('image/png')
  const prefix = 'data:image/png;base64,'
  if (!href.startsWith(prefix) || href.length === prefix.length) throw new Error('LifeLines native-grid PNG encoding failed')
  return href
}

function freezeGenerated<T>(value: T): T {
  if (value !== null && typeof value === 'object') {
    for (const child of Object.values(value)) freezeGenerated(child)
    Object.freeze(value)
  }
  return value
}

/** Prepare geometry and image together, sharing successful work with the component consuming the same input. */
export function prepareLifeLinesRender(data: LifeLinesData): PreparedLifeLinesRender {
  const geometry = lifelinesGeometry(data)
  const signature = JSON.stringify(geometry)
  const key = toRaw(data)
  const previous = preparedByInput.get(key)
  if (previous?.signature === signature) return previous.snapshot

  const nativeHref = nativePng(geometry)
  const snapshot = Object.freeze({ geometry: freezeGenerated(geometry), nativeHref })
  preparedByInput.set(key, { signature, snapshot })
  return snapshot
}
