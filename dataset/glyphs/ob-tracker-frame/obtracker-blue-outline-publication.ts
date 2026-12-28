import { planMscPublicationSampling, sampleMscPublicationRgba } from '../_shared/msc-publication-sampling.ts'
import type { ObTrackerInput } from './obtracker-frame.ts'

export type ObTrackerBlueOutlineSource = Extract<ObTrackerInput, { inputKind: 'display-proxy' }>

export interface ObTrackerBlueOutlineRect {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
  readonly fill: string
}

type Bounds = readonly [number, number, number, number]

// Physical coordinates measured on the opaque card in the embedded figure.
export const obTrackerBlueOutlineSourceStyle = Object.freeze({
  sourceKey: 'dbd37dd56788-p007-927e756a08:1',
  nativeFigureSize: Object.freeze([2035, 847] as const),
  nativeToFixedFrame: Object.freeze([0.4921583770826935, 0, 0, 0.4921583875996163, -454.52001953125, -40.002197265625] as const),
  frame: Object.freeze([62, 366] as const),
  overlayBounds: Object.freeze([1, 163, 28, 240] as const),
  outerRectNative: Object.freeze([930.5, 418.5, 975.25, 569.25] as const),
  whiteOpeningNative: Object.freeze([936.75, 424.75, 969, 513] as const),
  blueRgb: Object.freeze([185, 200, 254] as const),
  bottomRuleNativeY: Object.freeze([568.5, 574] as const),
  ruleRgb: Object.freeze([204, 204, 204] as const),
})

function sameTuple(actual: readonly number[], expected: readonly number[]) {
  return Array.isArray(actual) && actual.length === expected.length &&
    expected.every((item, index) => actual[index] === item)
}

function matchesStyle(data: ObTrackerInput | null | undefined): data is ObTrackerBlueOutlineSource {
  const { sourceKey, frame, nativeToFixedFrame } = obTrackerBlueOutlineSourceStyle
  return data?.inputKind === 'display-proxy' && data.sourceKey === sourceKey && data.originalProcesses === null &&
    sameTuple(data.frame, frame) && sameTuple(data.nativeToFrame, nativeToFixedFrame) &&
    Array.isArray(data.marks) && data.marks.length > 0
}

function orderedMarkJson(marks: ObTrackerBlueOutlineSource['marks']) {
  return JSON.stringify(marks, (_key, item: unknown) =>
    item && typeof item === 'object' && !Array.isArray(item)
      ? Object.fromEntries(Object.keys(item).sort().map(key => [key, (item as Record<string, unknown>)[key]]))
      : item,
  )
}

const overlap = (pixel: number, left: number, right: number) =>
  Math.max(0, Math.min(pixel + 1, right) - Math.max(pixel, left))

function area(x: number, y: number, [left, top, right, bottom]: Bounds) {
  return overlap(x, left, right) * overlap(y, top, bottom)
}

function samplePatch() {
  const style = obTrackerBlueOutlineSourceStyle
  const [left, top, right, bottom] = style.overlayBounds
  const plan = planMscPublicationSampling({
    nativeFigureSize: style.nativeFigureSize,
    nativeFigureToPage4x: style.nativeToFixedFrame,
    fixedFramePage4xBounds: style.overlayBounds,
  }, [0, 0, right-left, bottom-top])
  const [l, t, r, b] = plan.nativePatch
  const rgba = new Uint8ClampedArray(4 * (r-l) * (b-t))
  let i = 0
  for (let y = t; y < b; y += 1) {
    const rule = overlap(y, ...style.bottomRuleNativeY)
    const background = style.ruleRgb.map(gray => Math.floor(255 - (255-gray) * rule))
    for (let x = l; x < r; x += 1) {
      const blue = area(x, y, style.outerRectNative) - area(x, y, style.whiteOpeningNative)
      for (const [channel, gray] of background.entries()) {
        rgba[i++] = Math.floor(gray + (style.blueRgb[channel]-gray) * blue)
      }
      rgba[i++] = 255
    }
  }
  return sampleMscPublicationRgba(plan, rgba)
}

type MutableRect = { -readonly [P in keyof ObTrackerBlueOutlineRect]: ObTrackerBlueOutlineRect[P] }

function rectangles(rgba: Uint8ClampedArray): readonly ObTrackerBlueOutlineRect[] {
  const [x0, y0, x1, y1] = obTrackerBlueOutlineSourceStyle.overlayBounds
  const width = x1-x0
  const colorAt = (p: number) => {
    const o = p*4
    const hex = (rgba[o] << 16) | (rgba[o+1] << 8) | rgba[o+2]
    return '#' + hex.toString(16).padStart(6, '0')
  }
  const result: MutableRect[] = []
  let open = new Map<string, MutableRect>()
  for (let y = 0; y < y1-y0; y += 1) {
    const next = new Map<string, MutableRect>()
    let x = 0
    while (x < width) {
      const fill = colorAt(y*width+x)
      let stop = x + 1
      while (stop < width && colorAt(y*width+stop) === fill) stop += 1
      const key = `${x},${stop},${fill}`
      const existing = open.get(key)
      if (existing) {
        existing.height += 1
        next.set(key, existing)
      } else {
        const rect = { x: x0+x, y: y0+y, width: stop-x, height: 1, fill }
        result.push(rect)
        next.set(key, rect)
      }
      x = stop
    }
    open = next
  }
  return Object.freeze(result.map(rect => Object.freeze(rect)))
}

let cached: readonly ObTrackerBlueOutlineRect[] | undefined

/** publicationSource is the verified inventory attachment, independent of editable data. */
export function obTrackerBlueOutlinePublication(
  data: ObTrackerInput,
  publicationSource?: ObTrackerBlueOutlineSource | null,
): readonly ObTrackerBlueOutlineRect[] | null {
  if (!matchesStyle(data) || !matchesStyle(publicationSource)) return null
  if (orderedMarkJson(data.marks) !== orderedMarkJson(publicationSource.marks)) return null
  cached ??= rectangles(samplePatch())
  return cached
}
