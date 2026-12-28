import { orderedStarGeometry } from '../_shared/ordered-star.ts'

type Point = readonly [number, number]
type ClipBox = readonly [number, number, number, number]
type Transform = readonly [number, number, number, number]

export interface FilledRadialStarRecord {
  id: string
  values: readonly number[] | null
}

export interface FilledRadialStarOptions {
  valueDomains: readonly Point[]
  radius: number
  angles?: readonly number[]
}

export interface FilledRadialStarLayout {
  frame: Point
  center: Point
}

export interface FilledRadialStarStyle {
  fill: string
  stroke: string
  background: string
  strokeWidth: number
}

interface FilledRadialStarDisplay {
  id: string
  radii: readonly number[]
  angles: readonly number[]
  center?: Point
}

export interface FilledRadialStarSourceViewport {
  frame: Point
  transform: Transform
  clipBox?: ClipBox
  clipToFrame?: true
}

export interface FilledRadialStarRecordData {
  inputKind: 'record'
  record: FilledRadialStarRecord | null
  options: FilledRadialStarOptions
  layout: FilledRadialStarLayout
  style: FilledRadialStarStyle
  sourceDisplay?: null
  sourceViewport?: null
}

export interface FilledRadialStarSourceData {
  inputKind: 'display-proxy'
  record: null
  options?: null
  layout: FilledRadialStarLayout
  style: FilledRadialStarStyle
  sourceDisplay: FilledRadialStarDisplay
  sourceViewport?: FilledRadialStarSourceViewport | null
}

export type FilledRadialStarData = FilledRadialStarRecordData | FilledRadialStarSourceData

interface FilledRadialStarAxis {
  readonly index: number
  readonly angle: number
  readonly value: number | null
  readonly point: Readonly<{ x: number; y: number }>
}

export interface FilledRadialStarGeometry {
  readonly inputKind: FilledRadialStarData['inputKind']
  readonly status: 'ready' | 'unknown'
  readonly recordId: string | null
  readonly displayId: string | null
  readonly frame: Point
  readonly center: Point
  readonly viewBox: string
  readonly transform: Transform | null
  readonly clipBox: ClipBox | null
  readonly style: Readonly<FilledRadialStarStyle>
  readonly axes: readonly FilledRadialStarAxis[]
  readonly points: string
}

export interface FilledRadialStarRenderResult {
  geometry: FilledRadialStarGeometry | null
  error: string
}

const hexPaint = /^#(?:[0-9a-f]{3}|[0-9a-f]{4}|[0-9a-f]{6}|[0-9a-f]{8})$/i
const clipTolerance = 0.0001

function finiteArray(input: unknown, length: number): input is number[] {
  return Array.isArray(input) && input.length === length && Array.from(input).every(Number.isFinite)
}

function point(input: Point, message: string): Point {
  if (!finiteArray(input, 2)) throw new Error(message)
  return Object.freeze([input[0], input[1]] as const)
}

function frameSize(input: Point): Point {
  const size = point(input, '星形画框需要两个有限坐标。')
  if (size[0] <= 0 || size[1] <= 0) throw new Error('星形画框的宽和高须大于零。')
  return size
}

function copyStyle(style: FilledRadialStarStyle): Readonly<FilledRadialStarStyle> {
  const { fill, stroke, background, strokeWidth } = style
  if (![fill, stroke, background].every(paint => typeof paint === 'string' && hexPaint.test(paint))) {
    throw new Error('星形填色、线色和背景须为十六进制颜色。')
  }
  if (!Number.isFinite(strokeWidth) || strokeWidth < 0) throw new Error('星形线宽须为有限非负数。')
  return Object.freeze({ fill, stroke, background, strokeWidth })
}

function checkedDomains(domains: FilledRadialStarOptions['valueDomains']): readonly Point[] {
  if (!Array.isArray(domains) || domains.length < 3) throw new Error('至少三个维度须各有明确的数值范围。')
  return Object.freeze(Array.from(domains, domain => {
    if (!finiteArray(domain, 2) || domain[1] <= domain[0]) {
      throw new Error('每维数值范围须为有限、递增的最小值和最大值。')
    }
    return Object.freeze([domain[0], domain[1]] as const)
  }))
}

function sourceClip(box: ClipBox, frame: Point): ClipBox {
  if (!finiteArray(box, 4)) throw new Error('原图裁切框需要四个有限坐标。')
  const [x0, y0, x1, y1] = box
  if (x0 < -clipTolerance || y0 < -clipTolerance || x1 > frame[0] + clipTolerance || y1 > frame[1] + clipTolerance) {
    throw new Error('原图裁切框超出原图范围。')
  }
  const clipped = [Math.max(0, x0), Math.max(0, y0), Math.min(frame[0], x1), Math.min(frame[1], y1)] as const
  if (clipped[2] <= clipped[0] || clipped[3] <= clipped[1]) throw new Error('原图裁切框宽高须大于零。')
  return Object.freeze(clipped)
}

export function defaultFilledRadialStarLayout(): FilledRadialStarLayout {
  return { frame: [240, 240], center: [120, 120] }
}

export function defaultFilledRadialStarStyle(): FilledRadialStarStyle {
  return { fill: '#83abc9', stroke: '#000000', background: '#ffffff', strokeWidth: 1.5 }
}

export function filledRadialStarGeometry(data: FilledRadialStarData): FilledRadialStarGeometry {
  const nativeFrame = frameSize(data.layout.frame)
  let center = point(data.layout.center, '星形中心需要两个有限坐标。')
  const style = copyStyle(data.style)
  const { inputKind } = data
  let frame = nativeFrame
  let transform: Transform | null = null
  let clipBox: ClipBox | null = null
  let recordId: string | null = null
  let displayId: string | null = null
  let values: readonly number[] | null
  let valueDomains: readonly Point[] | undefined
  let angles: readonly number[] | undefined
  let radius: number
  if (inputKind === 'record') {
    if (data.sourceDisplay != null || data.sourceViewport != null) throw new Error('原始记录需要独立于原图展示参数。')
    const { record, options } = data
    const domains = checkedDomains(options.valueDomains)
    valueDomains = domains
    radius = options.radius
    angles = options.angles
    if (angles !== undefined && !finiteArray(angles, domains.length)) {
      throw new Error('每个星形维度需要一个有效角度。')
    }
    if (record !== null && (typeof record?.id !== 'string' || !record.id.trim())) {
      throw new Error('原始记录须有标识。')
    }
    recordId = record?.id ?? null
    values = record === null ? null : record.values
    if (values !== null) {
      if (!finiteArray(values, domains.length)) throw new Error('原始记录须为每个维度提供有限数值。')
      if (values.some((value, i) => value < domains[i]![0] || value > domains[i]![1])) {
        throw new Error('原始数值超出对应维度的范围。')
      }
      // Preserve the ratio passed to the helper when two finite bounds have an overflowing span.
      const scales = domains.map(([min, max]) => Number.isFinite(max - min) ? 1 : .5)
      values = values.map((value, i) => value * scales[i]!)
      valueDomains = domains.map(([min, max], i) => [min * scales[i]!, max * scales[i]!])
    }
  } else if (inputKind === 'display-proxy') {
    if (data.record !== null || data.options != null) throw new Error('原图展示参数需要独立于原始记录。')
    const { sourceDisplay, sourceViewport } = data
    if (typeof sourceDisplay?.id !== 'string' || !sourceDisplay.id.trim()) throw new Error('原图展示参数须有标识。')
    const { radii } = sourceDisplay
    if (!Array.isArray(radii) || radii.length < 3 || !finiteArray(radii, radii.length) || radii.some(r => r < 0)) {
      throw new Error('原图至少需要三个有限的非负显示半径。')
    }
    // Convert lengths to the geometry helper's unit interval, then restore the same display scale.
    radius = radii.reduce((max, r) => Math.max(max, r), 0) || 1
    values = radii.map(r => r / radius)
    if (!finiteArray(sourceDisplay.angles, radii.length)) throw new Error('原图须为每条射线指定一个有效角度。')
    angles = sourceDisplay.angles
    displayId = sourceDisplay.id
    if (sourceDisplay.center !== undefined) center = point(sourceDisplay.center, '原图中心需要两个有限坐标。')
    if (sourceViewport) {
      if (sourceViewport.clipToFrame !== undefined && sourceViewport.clipToFrame !== true) {
        throw new Error('原图视口须保留固定裁切框。')
      }
      frame = frameSize(sourceViewport.frame)
      const t = sourceViewport.transform
      if (!finiteArray(t, 4) || t[0] <= 0 || t[1] <= 0) throw new Error('原图视口变换需要有限的正缩放和平移。')
      transform = Object.freeze([t[0], t[1], t[2], t[3]] as const)
      if (sourceViewport.clipBox !== undefined) clipBox = sourceClip(sourceViewport.clipBox, nativeFrame)
    }
  } else {
    throw new Error('星形输入类型无效。')
  }
  if (!Number.isFinite(radius) || radius <= 0) throw new Error('星形半径须为有限正数。')
  const ordered = values === null ? null : orderedStarGeometry({
    values, valueDomains, axisAngles: angles, radius, center, size: nativeFrame,
    dataClass: style.stroke, strokeWidth: style.strokeWidth, renderStyle: 'dosfa',
  })
  const [sx, sy, tx, ty] = transform ?? [1, 1, 0, 0]
  const axes = Object.freeze((ordered?.axes ?? []).map(({ index, angle, value, point }) => {
    if (!Number.isFinite(point.x * sx + tx) || !Number.isFinite(point.y * sy + ty)) {
      throw new Error('星形端点在显示坐标中超出数值范围。')
    }
    return Object.freeze({
      index, angle, value: inputKind === 'record' ? value : null,
      point: Object.freeze(point),
    })
  }))
  return Object.freeze({
    inputKind, status: ordered ? 'ready' : 'unknown', recordId, displayId, frame, center,
    style, transform, clipBox, viewBox: `0 0 ${frame[0]} ${frame[1]}`,
    axes, points: ordered?.points ?? '',
  })
}

export function filledRadialStarWithRecord(
  _template: FilledRadialStarData, record: FilledRadialStarRecord | null,
  options: FilledRadialStarOptions, layout = defaultFilledRadialStarLayout(),
): FilledRadialStarRecordData {
  return {
    inputKind: 'record', record: record && { id: record.id, values: record.values && [...record.values] },
    options: {
      valueDomains: options.valueDomains.map(([min, max]) => [min, max]),
      radius: options.radius,
      ...(options.angles === undefined ? {} : { angles: [...options.angles] }),
    },
    layout: { frame: [...layout.frame], center: [...layout.center] },
    style: defaultFilledRadialStarStyle(),
  }
}

export function resolveFilledRadialStarGlyph(
  data: FilledRadialStarData, previous?: FilledRadialStarRenderResult,
): FilledRadialStarRenderResult {
  try {
    return { geometry: filledRadialStarGeometry(data), error: '' }
  } catch (error) {
    return { geometry: previous?.geometry ?? null, error: error instanceof Error ? error.message : String(error) }
  }
}
