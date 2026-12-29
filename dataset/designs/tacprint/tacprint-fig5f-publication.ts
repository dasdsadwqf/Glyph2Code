import { tacprintGeometry, type TacPrintData } from './tacprint.ts'
import { planSbssKernelImageSampling, sampleSbssKernelGray,
  type SbssKernelPublicationRegistration } from '../_shared/sbss-kernel-publication-sampling.ts'

type Band = readonly [number, number]
type NativeRect = readonly [number, number, number, number, number]
type Dash = { x: number; y: number; width: number; height: number; period: number; last: number; gray: number }

export interface TacPrintFig5fPublication {
  readonly registration: SbssKernelPublicationRegistration
  readonly rows: Readonly<Record<'spatial' | 'kinematic', Readonly<Record<string, Band>>>>
  readonly paperLeader: Readonly<Dash>
}

const sourceKey = 'ef2ef4c8511d-p007-b56870d032:6'
export const tacPrintFig5fPublicationProfile = 'fig5f-native-2x-pdf-cubic-v1'

export function planTacPrintFig5fPublication(data: TacPrintData, profile: TacPrintFig5fPublication) {
  const reg = profile.registration
  const [width, height] = reg.nativeImageSize
  const [sx, skewY, skewX, sy, tx, ty] = reg.nativeToPage4x
  const [left, top, right, bottom] = reg.fixedPage4xBounds
  if (reg.sourceKey !== sourceKey || width !== 2050 || height !== 1095 ||
      skewY || skewX || ![tx, ty].every(Number.isFinite) ||
      !(sx > .4 && sx < .5 && sy > .4 && sy < .5) ||
      ![left, top, right, bottom].every(Number.isSafeInteger) ||
      right - left !== 870 || bottom - top !== 130 ||
      data.frame[0] !== 870 || data.frame[1] !== 130 ||
      data.inputKind !== 'display-proxy' || data.view !== 'unwrapped') {
    throw Error('TacPrint sampling requires the original Fig. 5(F) frame and expanded data.')
  }
  const geometry = tacprintGeometry(data)
  const { rows, paperLeader } = profile
  const { x, y, width: dashWidth, height: dashHeight, period, last, gray } = paperLeader
  if (geometry.status !== 'display-estimate' || geometry.cells.length !== 456 || geometry.summaries.length !== 24 ||
      geometry.labels.length || Object.keys(rows.spatial).length !== 5 || Object.keys(rows.kinematic).length !== 12 ||
      ![x, y, dashWidth, dashHeight, period].every(Number.isFinite) ||
      !(dashWidth > 0 && dashHeight > 0 && dashWidth < period && period < 32 && dashHeight < 10) ||
      x < 0 || y < 0 || y > height || !Number.isSafeInteger(last) || last < 1 || last > 64 ||
      x + last * period > width || gray !== 0) {
    throw Error('Invalid TacPrint source grid or guide lines.')
  }
  const rectangle = (shape: { x: number; y: number; width: number; height: number; color: string; value: number | null },
    row?: Band): NativeRect => {
    if (shape.value === null) throw Error('TacPrint sampling requires visible source intensity proxies.')
    const [a, b] = row ?? [shape.y, shape.y + shape.height]
    return [(left + shape.x - tx) / sx, (top + a - ty) / sy,
      (left + shape.x + shape.width - tx) / sx, (top + b - ty) / sy,
      Number.parseInt(shape.color.slice(1), 16)]
  }
  const cells = geometry.cells.map(shape => {
    if (shape.family === 'temporal') return rectangle(shape)
    const row = rows[shape.family][shape.dimension]
    if (!Array.isArray(row) || row.length !== 2 || !row.every(Number.isFinite) ||
        row[0] < 0 || row[1] > 130 || row[0] >= row[1]) throw Error('TacPrint color cells lack valid row boundaries within a family.')
    return rectangle(shape, row)
  })
  const rectangles = [...cells, ...geometry.summaries.map(shape => rectangle(shape))]
  // The PDF image loader first aggregates 2 × 2 native samples. Keep the
  // original affine extent when the odd final source row rounds up.
  const halfWidth = Math.ceil(width / 2), halfHeight = Math.ceil(height / 2)
  const filter = planSbssKernelImageSampling({ ...reg, nativeImageSize: [halfWidth, halfHeight],
    nativeToPage4x: [sx * width / halfWidth, 0, 0, sy * height / halfHeight, tx, ty] })
  return { filter, nativeSize: reg.nativeImageSize, rectangles, paperLeader, sourceKey }
}

type Plan = ReturnType<typeof planTacPrintFig5fPublication>

export function renderTacPrintFig5fPublication(plan: Plan, includeLeader = true): Uint8ClampedArray {
  const [l, t, r, b] = plan.filter.nativePatch
  const [left, top, right, bottom] = [2 * l, 2 * t, 2 * r, 2 * b]
  const [patchWidth, patchHeight] = [right - left, bottom - top]
  const base = new Float64Array(3 * patchWidth * patchHeight).fill(255)
  const draw = ([x0, y0, x1, y1, rgb]: NativeRect, multiply: boolean) => {
    const red = (rgb >> 16) & 255, green = (rgb >> 8) & 255, blue = rgb & 255
    for (let yy = Math.max(top, Math.floor(y0)); yy < Math.min(bottom, Math.ceil(y1)); yy++) {
      const dy = Math.min(yy + 1, y1) - Math.max(yy, y0)
      for (let xx = Math.max(left, Math.floor(x0)); xx < Math.min(right, Math.ceil(x1)); xx++) {
        const area = dy * (Math.min(xx + 1, x1) - Math.max(xx, x0))
        const i = 3 * ((yy - top) * patchWidth + xx - left)
        if (multiply) {
          const remaining = 1 - area
          base[i] *= remaining
          base[i + 1] *= remaining
          base[i + 2] *= remaining
        } else {
          base[i] += (red - 255) * area
          base[i + 1] += (green - 255) * area
          base[i + 2] += (blue - 255) * area
        }
      }
    }
  }
  plan.rectangles.forEach(rect => draw(rect, false))
  if (includeLeader) {
    const { x, y, width, height, period, last } = plan.paperLeader
    for (let i = 0; i <= last; i++) {
      const cx = x + period * i
      draw([cx - width / 2, y - height / 2, cx + width / 2, y + height / 2, 0], true)
    }
  }
  const native = new Uint8ClampedArray(base)
  const half = new Uint8Array((r - l) * (b - t))
  const [w, h] = plan.filter.outputSize
  const rgba = new Uint8ClampedArray(4 * w * h).fill(255)
  for (let channel = 0; channel < 3; channel++) {
    for (let py = 0, i = 0; py < patchHeight; py += 2) {
      const nextY = Math.min(py + 1, plan.nativeSize[1] - 1 - top)
      for (let px = 0; px < patchWidth; px += 2, i++) {
        const nextX = Math.min(px + 1, plan.nativeSize[0] - 1 - left)
        half[i] = (native[3 * (py * patchWidth + px) + channel] + native[3 * (py * patchWidth + nextX) + channel]
          + native[3 * (nextY * patchWidth + px) + channel] + native[3 * (nextY * patchWidth + nextX) + channel]) >> 2
      }
    }
    const output = sampleSbssKernelGray(plan.filter, half)
    for (let i = 0; i < output.length; i++) rgba[4 * i + channel] = output[i]
  }
  return rgba
}

export function paintTacPrintFig5fPublication(canvas: HTMLCanvasElement, plan: Plan) {
  const [width, height] = plan.filter.outputSize
  if (canvas.width !== width) canvas.width = width
  if (canvas.height !== height) canvas.height = height
  const context = canvas.getContext('2d', {alpha: false})
  if (!context) throw Error('TacPrint source canvas unavailable.')
  const image = context.createImageData(width, height)
  image.data.set(renderTacPrintFig5fPublication(plan))
  context.putImageData(image, 0, 0)
}
