type Size = readonly [number, number]
type Edges = readonly [number, number, number, number]

export interface MscPublicationSampling {
  nativeFigureSize: Size
  nativeFigureToPage4x: readonly [number, 0, 0, number, number, number]
  fixedFramePage4xBounds: Edges
}

type Contribution = { start: number; weights: readonly number[] }
type AxisPlan = { start: number; end: number; samples: readonly Contribution[] }

export interface MscPublicationSamplingPlan {
  readonly nativePatch: Edges
  readonly publicationBounds: Edges
  readonly outputSize: Size
  readonly patchViewBox: Edges
  readonly horizontal: readonly Contribution[]
  readonly vertical: readonly Contribution[]
}

const maxOutputPixels = 1_000_000
const maxOutputSide = 4_096
const maxPatchPixels = 4_000_000
const maxPatchSide = 8_192
const maxKernelWidth = 64
const weightTotal = 256

function invalid(): never {
  throw new Error('Invalid MSC source sampling layout.')
}

function numericList(values: unknown, length: number): values is number[] {
  return Array.isArray(values) && values.length === length && Array.from(values).every(Number.isFinite)
}

function planAxis(sourceLength: number, publicationLength: number, first: number, count: number): AxisPlan {
  const coarseLength = Math.ceil(sourceLength / 2)
  const zoom = publicationLength / coarseLength
  if (zoom > 1 || 2 / zoom > maxKernelWidth) invalid()

  const samples: Contribution[] = []
  for (let pixel = first; pixel < first + count; pixel++) {
    const center = (pixel + .5) / zoom - .5
    const start = Math.max(0, Math.ceil(center - 1 / zoom))
    const end = Math.min(coarseLength, Math.floor(center + 1 / zoom) + 1)
    const weights: number[] = []
    let strongest = 0
    let sum = 0
    for (let input = start; input < end; input++) {
      const distance = Math.min(1, Math.abs(input - center) * zoom)
      const cubic = (1 - distance) ** 2 * (1 + 2 * distance)
      const weight = Math.round(cubic * zoom * weightTotal)
      if (weight > (weights[strongest] ?? 0)) strongest = input - start
      weights.push(weight)
      sum += weight
    }
    weights[strongest] += weightTotal - sum
    samples.push({ start, weights })
  }

  const start = samples[0].start
  const tail = samples.at(-1)!
  const end = Math.min(sourceLength, 2 * (tail.start + tail.weights.length))
  return { start: start * 2, end, samples: samples.map(sample => ({
    start: sample.start - start, weights: sample.weights,
  })) }
}

export function planMscPublicationSampling(
  input: unknown, frame: Edges,
): MscPublicationSamplingPlan {
  if (!input || typeof input !== 'object' || Array.isArray(input)) invalid()
  const { nativeFigureSize, nativeFigureToPage4x, fixedFramePage4xBounds } = input as MscPublicationSampling
  if (Object.keys(input).length !== 3 || !numericList(nativeFigureSize, 2) ||
      !numericList(nativeFigureToPage4x, 6) || !numericList(fixedFramePage4xBounds, 4) ||
      ![...nativeFigureSize, ...fixedFramePage4xBounds].every(Number.isSafeInteger)) invalid()

  const [nativeWidth, nativeHeight] = nativeFigureSize
  const [sx, b, c, sy, tx, ty] = nativeFigureToPage4x
  const [fx, fy, right, bottom] = fixedFramePage4xBounds
  const width = right - fx
  const height = bottom - fy
  const pageBounds: Edges = [
    Math.floor(tx), Math.floor(ty), Math.ceil(tx + sx * nativeWidth), Math.ceil(ty + sy * nativeHeight),
  ]
  if (sx <= 0 || sy <= 0 || b !== 0 || c !== 0 || nativeWidth <= 0 || nativeHeight <= 0 ||
      !pageBounds.every(Number.isSafeInteger) || width <= 0 || height <= 0 ||
      width > maxOutputSide || height > maxOutputSide || width * height > maxOutputPixels ||
      fx < pageBounds[0] || fy < pageBounds[1] ||
      right > pageBounds[2] || bottom > pageBounds[3] ||
      frame[0] !== 0 || frame[1] !== 0 || frame[2] !== width || frame[3] !== height) invalid()

  const x = planAxis(nativeWidth, pageBounds[2] - pageBounds[0], fx - pageBounds[0], width)
  const y = planAxis(nativeHeight, pageBounds[3] - pageBounds[1], fy - pageBounds[1], height)
  const patchWidth = x.end - x.start
  const patchHeight = y.end - y.start
  if (patchWidth > maxPatchSide || patchHeight > maxPatchSide || patchWidth * patchHeight > maxPatchPixels) invalid()

  return {
    nativePatch: [x.start, y.start, x.end, y.end],
    publicationBounds: pageBounds,
    outputSize: [width, height],
    patchViewBox: [x.start * sx + tx - fx, y.start * sy + ty - fy, patchWidth * sx, patchHeight * sy],
    horizontal: x.samples,
    vertical: y.samples,
  }
}

function boxAverage(rgba: Uint8ClampedArray, width: number, height: number) {
  const columns = Math.ceil(width / 2)
  const rows = Math.ceil(height / 2)
  const rgb = new Uint8Array(columns * rows * 3)
  let out = 0
  for (let row = 0; row < height; row += 2) {
    const row1 = Math.min(row + 1, height - 1) * width * 4
    const row0 = row * width * 4
    for (let column = 0; column < width; column += 2) {
      const c0 = column * 4
      const c1 = Math.min(column + 1, width - 1) * 4
      for (let channel = 0; channel < 3; channel++) {
        rgb[out++] = Math.floor((rgba[row0 + c0 + channel] + rgba[row0 + c1 + channel] +
                                rgba[row1 + c0 + channel] + rgba[row1 + c1 + channel]) / 4)
      }
    }
  }
  return rgb
}

export function sampleMscPublicationRgba(plan: MscPublicationSamplingPlan, opaqueRgba: Uint8ClampedArray) {
  const [left, top, right, bottom] = plan.nativePatch
  const nativeWidth = right - left
  const nativeHeight = bottom - top
  if (opaqueRgba.length !== 4 * nativeWidth * nativeHeight) invalid()
  const coarse = boxAverage(opaqueRgba, nativeWidth, nativeHeight)
  const coarseWidth = Math.ceil(nativeWidth / 2)
  const coarseHeight = Math.ceil(nativeHeight / 2)
  const [width, height] = plan.outputSize
  const columns = new Uint8Array(coarseHeight * width * 3)
  for (let y = 0; y < coarseHeight; y++) {
    for (const [x, sample] of plan.horizontal.entries()) {
      for (let channel = 0; channel < 3; channel++) {
        let value = 0
        for (const [k, weight] of sample.weights.entries()) {
          value += weight * coarse[(y * coarseWidth + sample.start + k) * 3 + channel]
        }
        columns[(y * width + x) * 3 + channel] = Math.round(value / weightTotal)
      }
    }
  }
  const rgba = new Uint8ClampedArray(width * height * 4)
  for (const [y, sample] of plan.vertical.entries()) {
    for (let x = 0; x < width; x++) {
      const output = (y * width + x) * 4
      for (let channel = 0; channel < 3; channel++) {
        let value = 0
        for (const [k, weight] of sample.weights.entries()) {
          value += weight * columns[((sample.start + k) * width + x) * 3 + channel]
        }
        rgba[output + channel] = Math.round(value / weightTotal)
      }
      rgba[output + 3] = 255
    }
  }
  return rgba
}

export async function rasterizeMscPublicationSvg(svg: SVGSVGElement, plan: MscPublicationSamplingPlan) {
  if (svg.querySelector('image, use, foreignObject')) {
    throw new Error('MSC source sampling requires generated marks.')
  }
  const [left, top, right, bottom] = plan.nativePatch
  const width = right - left
  const height = bottom - top
  const generated = svg.cloneNode(true) as SVGSVGElement
  generated.setAttribute('width', String(width))
  generated.setAttribute('height', String(height))
  generated.setAttribute('viewBox', plan.patchViewBox.join(' '))
  generated.setAttribute('preserveAspectRatio', 'none')
  generated.removeAttribute('style')
  generated.removeAttribute('class')
  generated.removeAttribute('display')
  generated.removeAttribute('hidden')
  const source = new XMLSerializer().serializeToString(generated)
  const url = URL.createObjectURL(new Blob([source], { type: 'image/svg+xml;charset=utf-8' }))
  try {
    const image = new Image()
    image.src = url
    await image.decode()
    const patch = svg.ownerDocument.createElement('canvas')
    patch.width = width
    patch.height = height
    const context = patch.getContext('2d', { alpha: false, willReadFrequently: true })
    if (!context) throw new Error('MSC source canvas unavailable.')
    context.fillStyle = '#ffffff'
    context.fillRect(0, 0, width, height)
    context.drawImage(image, 0, 0, width, height)
    return sampleMscPublicationRgba(plan, context.getImageData(0, 0, width, height).data)
  } finally {
    URL.revokeObjectURL(url)
  }
}

export async function paintMscPublicationCanvas(
  canvas: HTMLCanvasElement, svg: SVGSVGElement, plan: MscPublicationSamplingPlan,
  isCurrent = () => true,
) {
  const rgba = await rasterizeMscPublicationSvg(svg, plan)
  if (!isCurrent()) return false
  const [width, height] = plan.outputSize
  const context = canvas.getContext('2d', { alpha: false })
  if (!context) throw new Error('MSC source canvas unavailable.')
  canvas.width = width
  canvas.height = height
  context.putImageData(new ImageData(rgba, width, height), 0, 0)
  return true
}
