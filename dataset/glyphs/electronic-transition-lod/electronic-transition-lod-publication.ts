import type { ElectronicTransitionData } from './electronic-transition-lod.ts'
import { planSbssKernelImageSampling, sampleSbssKernelGray } from '../_shared/sbss-kernel-publication-sampling.ts'

export const ELECTRONIC_TRANSITION_LOD_PUBLICATION_KEY = 'fa407634edd6-p006-250d5ffe4f:1'
export type ElectronicTransitionPublicationRect = Readonly<{
  x: number; y: number; width: number; height: number; fill: string;
}>

const frame = [53, 56] as const
const slots = [
  {id: 'particle-B', side: 'particle', groupId: 'B', box: [4.59335, 6.27304, 42.7603, 17.60687], gray: 149},
  {id: 'hole-A', side: 'hole', groupId: 'A', box: [4.68872, 29.48497, 42.61244, 17.59223], gray: 0},
] as const

// Fig. 3(a) L1. Edges are integrated from the two native xref 11 bars'
// signed ink profiles. The sampled PDF placement uses the fixed frame origin.
const nativeBars = [
  {bounds: [87.72883379807725, 98.99053268020417, 140.20813120930666, 120.59928614882207], rgb: [147, 149, 152]},
  {bounds: [87.84575163398694, 127.47843137254901, 140.1437908496732, 149.06928104575164], rgb: [0, 0, 0]},
] as const

function sameTuple(actual: unknown, expected: readonly number[]) {
  return Array.isArray(actual) && actual.length === expected.length && expected.every((n, i) => n === actual[i])
}

function matchesSource(data: ElectronicTransitionData | null | undefined) {
  if (data?.inputKind !== 'display-proxy' || data.level !== 1 || data.record?.transferMatrices !== null) return false
  const display = data.display
  if (!display || !sameTuple(display.frame, frame) || !Array.isArray(display.bars) || display.bars.length !== 2 ||
      !Array.isArray(display.guides) || display.guides.length || !Array.isArray(display.whiskers) || display.whiskers.length) return false
  return slots.every((slot, i) => {
    const bar = display.bars[i]
    return bar?.id === slot.id && bar.side === slot.side && bar.groupId === slot.groupId &&
      bar.gray === slot.gray && sameTuple(bar.box, slot.box)
  })
}

function overlap(pixel: number, start: number, end: number) {
  return Math.max(0, Math.min(pixel + 1, end) - Math.max(pixel, start))
}

function sampleColors() {
  const plan = planSbssKernelImageSampling({
    sourceKey: ELECTRONIC_TRANSITION_LOD_PUBLICATION_KEY,
    nativeImageSize: [939, 301],
    nativeToPage4x: [0.8148000308880791, 0, 0, 0.8148000216563278, -66.88800048828125, -74.38446044921875],
    fixedPage4xBounds: [0, 0, ...frame],
  })
  const [l, t, r, b] = plan.nativePatch
  const width = r - l
  const channels = [0, 1, 2].map(channel => {
    const patch = new Uint8Array(width * (b - t)).fill(255)
    for (const {bounds: [left, top, right, bottom], rgb} of nativeBars) {
      for (let y = Math.floor(top); y < Math.ceil(bottom); y++) {
        const rowCoverage = overlap(y, top, bottom)
        for (let x = Math.floor(left); x < Math.ceil(right); x++) {
          const area = rowCoverage * overlap(x, left, right)
          patch[(y - t) * width + x - l] = Math.round(255 + (rgb[channel] - 255) * area)
        }
      }
    }
    return sampleSbssKernelGray(plan, patch)
  })
  return (pixel: number) => (channels[0][pixel] << 16) | (channels[1][pixel] << 8) | channels[2][pixel]
}

type MutableRect = { -readonly [P in keyof ElectronicTransitionPublicationRect]: ElectronicTransitionPublicationRect[P] }

function publicationRects(): readonly ElectronicTransitionPublicationRect[] {
  const [width, height] = frame
  const colorAt = sampleColors()
  const marks: MutableRect[] = [{x: 0, y: 0, width, height, fill: '#ffffff'}]
  let previous = new Map<string, MutableRect>()
  for (let y = 0; y < height; y++) {
    const next = new Map<string, MutableRect>()
    for (let x = 0; x < width;) {
      const rgb = colorAt(y * width + x)
      let end = x + 1
      while (end < width && colorAt(y * width + end) === rgb) end++
      if (rgb !== 0xffffff) {
        const key = `${x},${end},${rgb}`
        const span = previous.get(key)
        if (span) {
          span.height++
          next.set(key, span)
        } else {
          const rect = {x, y, width: end - x, height: 1, fill: '#' + rgb.toString(16).padStart(6, '0')}
          marks.push(rect)
          next.set(key, rect)
        }
      }
      x = end
    }
    previous = next
  }
  return Object.freeze(marks.map(rect => Object.freeze(rect)))
}

let cached: readonly ElectronicTransitionPublicationRect[] | undefined

/** sourceKey is the trusted inventory case, supplied for the original publication view. */
export function electronicTransitionLodPublication(
  data: ElectronicTransitionData,
  sourceKey?: string | null,
): readonly ElectronicTransitionPublicationRect[] | null {
  if (sourceKey !== ELECTRONIC_TRANSITION_LOD_PUBLICATION_KEY || !matchesSource(data)) return null
  cached ??= publicationRects()
  return cached
}
