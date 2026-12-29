type Point = readonly [x: number, y: number]
type Box = readonly [left: number, top: number, right: number, bottom: number]
type Frame = readonly [x: number, y: number, width: number, height: number]
type Cap = 'butt' | 'round' | 'square'
type Stroke = { color: string; width: number; opacity?: number; cap?: Cap }
type ColorStop = { offset: number; color: string }
type Scale = { domain: Point; palette: readonly ColorStop[] }

type LayerId = { id: string }
type Region = LayerId & {
  kind: 'cell' | 'domain'
  box: Box
  value: number
  opacity?: number
  outline?: { stroke: Stroke; box?: Box }
}

/** Grid positions run column first, row second. An integer is a grid edge. */
export type HiPilerLayer = Region
  | (LayerId & { kind: 'loop'; center: Point; radii: Point; color: string; opacity?: number })
  | (LayerId & { kind: 'frame'; box: Box; stroke: Stroke })
  | (LayerId & { kind: 'diagonal'; from: Point; to: Point; stroke: Stroke })
  | (LayerId & {
      kind: 'flame'
      from: Point
      to: Point
      axisFrom: Point
      axisTo: Point
      width: number
      stops: readonly ColorStop[]
      cap?: Cap
    })

export interface HiPilerMatrixRecord {
  id: string
  matrix: readonly (readonly (number | null)[])[]
  annotations?: readonly HiPilerLayer[]
}

export type HiPilerMatrixOptions = Scale & {
  /** Physical edges. When omitted, cells divide the layout extent equally. */
  xEdges?: readonly number[]
  yEdges?: readonly number[]
}

type Layout = {
  frame: Frame
  xEdges: readonly number[]
  yEdges: readonly number[]
}

type Presentation = {
  layout: Layout
  style: { background: string; nullColor: string }
}

type RecordData = Presentation & {
  inputKind: 'record'
  record: HiPilerMatrixRecord
  options: HiPilerMatrixOptions
  display: null
}

export type HiPilerMatrixData = (RecordData | (Presentation & {
  inputKind: 'display-proxy'
  record: null
  options: null
  display: { scale: Scale; layers: readonly HiPilerLayer[] }
})) & {
  sourceEvidence?: unknown
  referenceCrop?: Frame
  atlasSize?: Point
}

type Rect = { x: number; y: number; width: number; height: number }
type Ellipse = { cx: number; cy: number; rx: number; ry: number }
type Line = { x1: number; y1: number; x2: number; y2: number }
type ValueState = 'known' | 'zero' | 'unknown'
type RegionGeometry = LayerId & {
  kind: 'cell' | 'domain'
  rect: Rect
  value: number | null
  state: ValueState
  fill: string
  opacity: number
  row?: number
  column?: number
  outline?: { rect: Rect; stroke: Stroke }
}
type LayerGeometry = RegionGeometry
  | (LayerId & { kind: 'loop'; ellipse: Ellipse; color: string; opacity: number })
  | (LayerId & { kind: 'frame'; rect: Rect; stroke: Stroke })
  | (LayerId & { kind: 'diagonal'; line: Line; stroke: Stroke })
  | (LayerId & { kind: 'flame'; line: Line; axis: Line; width: number; stops: readonly ColorStop[]; cap: Cap })

interface MatrixGeometry {
  inputKind: HiPilerMatrixData['inputKind']
  recordId: string | null
  bounds: Frame
  viewBox: string
  background: string
  state: 'display' | 'empty' | ValueState
  layers: LayerGeometry[]
}

const finite = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value)
const positive = (value: unknown): value is number => finite(value) && value > 0
const unit = (value: unknown): value is number => finite(value) && value >= 0 && value <= 1
const color = (value: unknown): value is string => typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)
const id = (value: unknown): value is string => typeof value === 'string' && value.trim().length > 0
const cap = (value: unknown): value is Cap => value === 'butt' || value === 'round' || value === 'square'
const stateOf = (value: number | null): ValueState => value === null ? 'unknown' : value === 0 ? 'zero' : 'known'
const geometryError = 'Matrix geometry exceeds the representable canvas range.'

function object(value: unknown): value is Record<string, unknown> {
  if (typeof value !== 'object' || value === null) return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

function point(value: unknown): Point {
  if (!Array.isArray(value) || value.length !== 2 || !finite(value[0]) || !finite(value[1])) {
    throw new Error('Supply two finite coordinates.')
  }
  return [value[0], value[1]]
}

function orderedBox(value: unknown): Box {
  if (!Array.isArray(value) || value.length !== 4 || ![...value].every(finite) ||
      value[0] >= value[2] || value[1] >= value[3]) {
    throw new Error('Provide finite rectangle bounds increasing from top left to bottom right.')
  }
  return [value[0], value[1], value[2], value[3]]
}

function edges(value: unknown, expectedLength?: number): number[] {
  if (!Array.isArray(value) || value.length < 2 ||
      (expectedLength !== undefined && value.length !== expectedLength)) {
    throw new Error('Grid boundary counts must match row and column counts.')
  }
  const values = [...value]
  for (let index = 0; index < values.length; index++) {
    if (!finite(values[index]) || (index > 0 && !positive(values[index] - values[index - 1]))) {
      throw new Error('Grid boundaries must be finite and increasing.')
    }
  }
  if (!positive(values[values.length - 1] - values[0])) throw new Error(geometryError)
  return values
}

function layoutOf(value: Layout): Layout {
  if (!object(value) || !Array.isArray(value.frame) || value.frame.length !== 4) {
    throw new Error('Provide a valid matrix canvas and grid.')
  }
  const [x, y, width, height] = value.frame
  if (!finite(x) || !finite(y) || !positive(width) || !positive(height) ||
      !finite(x + width) || !finite(y + height) || x + width <= x || y + height <= y) {
    throw new Error('Canvas requires finite coordinates and valid positive dimensions.')
  }
  return { frame: [x, y, width, height], xEdges: edges(value.xEdges), yEdges: edges(value.yEdges) }
}

function styleOf(value: Presentation['style']): Presentation['style'] {
  if (!object(value) || !color(value.background) || !color(value.nullColor)) {
    throw new Error('Background and unknown colors must be six-digit hexadecimal.')
  }
  return { background: value.background, nullColor: value.nullColor }
}

function orderedStops(value: readonly ColorStop[]): ColorStop[] {
  if (!Array.isArray(value) || value.length < 2) throw new Error('Specify color stops from 0 to 1.')
  const stops: ColorStop[] = []
  for (const stop of value) {
    if (!object(stop) || !unit(stop.offset) || !color(stop.color) ||
        (stops.length > 0 && stop.offset <= stops[stops.length - 1].offset)) {
      throw new Error('Color stops must increase strictly and use six-digit hex colors.')
    }
    stops.push({ offset: stop.offset, color: stop.color })
  }
  if (stops[0].offset !== 0 || stops[stops.length - 1].offset !== 1) {
    throw new Error('Color scale must include both 0 and 1.')
  }
  return stops
}

function scaleOf(value: Scale): Scale {
  if (!object(value) || !Array.isArray(value.domain) || value.domain.length !== 2 ||
      !finite(value.domain[0]) || !finite(value.domain[1]) || !positive(value.domain[1] - value.domain[0])) {
    throw new Error('Specify a finite increasing color domain.')
  }
  return { domain: [value.domain[0], value.domain[1]], palette: orderedStops(value.palette) }
}

function colorForValue(value: number, scale: Scale): string {
  const [min, max] = scale.domain
  if (!finite(value) || value < min || value > max) throw new Error('Matrix values must fall within the specified color domain.')
  const offset = (value - min) / (max - min)
  const end = scale.palette.findIndex(stop => offset <= stop.offset)
  const upper = scale.palette[end]
  if (offset === upper.offset) return upper.color
  const lower = scale.palette[end - 1]
  const t = (offset - lower.offset) / (upper.offset - lower.offset)
  const a = Number.parseInt(lower.color.slice(1), 16)
  const b = Number.parseInt(upper.color.slice(1), 16)
  return '#' + [16, 8, 0].map(shift => {
    const lo = (a >> shift) & 255
    const hi = (b >> shift) & 255
    return Math.round(lo + (hi - lo) * t).toString(16).padStart(2, '0')
  }).join('')
}

function opacityOf(value: unknown): number {
  if (value === undefined) return 1
  if (!unit(value)) throw new Error('Layer opacity must lie between 0 and 1.')
  return value
}

function capOf(value: unknown): Cap {
  if (value === undefined) return 'butt'
  if (!cap(value)) throw new Error('Line caps must be butt, round or square.')
  return value
}

function strokeOf(value: Stroke): Stroke {
  if (!object(value) || !color(value.color) || !positive(value.width)) {
    throw new Error('Stroke needs a six-digit hex color and finite positive width.')
  }
  return {
    color: value.color, width: value.width,
    ...(value.opacity === undefined ? {} : { opacity: opacityOf(value.opacity) }),
    ...(value.cap === undefined ? {} : { cap: capOf(value.cap) }),
  }
}

function layerOf(layer: HiPilerLayer): HiPilerLayer {
  if (!object(layer) || !id(layer.id)) throw new Error('Layer requires a valid ID.')
  const { kind, id: layerId } = layer
  switch (kind) {
    case 'cell':
    case 'domain': {
      if (!finite(layer.value)) throw new Error('Fill region requires finite values.')
      const region: Region = { kind, id: layerId, box: orderedBox(layer.box), value: layer.value }
      if (layer.opacity !== undefined) region.opacity = opacityOf(layer.opacity)
      if (layer.outline !== undefined) {
        if (!object(layer.outline)) throw new Error('Region outline requires valid geometry.')
        region.outline = { stroke: strokeOf(layer.outline.stroke) }
        if (layer.outline.box !== undefined) region.outline.box = orderedBox(layer.outline.box)
      }
      return region
    }
    case 'loop': {
      const radii = point(layer.radii)
      if (!radii.every(positive) || !color(layer.color)) throw new Error('Ring points need a positive radius and a six-digit hex color.')
      return {
        kind, id: layerId, center: point(layer.center), radii, color: layer.color,
        ...(layer.opacity === undefined ? {} : { opacity: opacityOf(layer.opacity) }),
      }
    }
    case 'frame':
      return { kind, id: layerId, box: orderedBox(layer.box), stroke: strokeOf(layer.stroke) }
    case 'diagonal':
      return { kind, id: layerId, from: point(layer.from), to: point(layer.to), stroke: strokeOf(layer.stroke) }
    case 'flame':
      if (!positive(layer.width)) throw new Error('Gradient lines need finite positive stroke widths.')
      return {
        kind, id: layerId, from: point(layer.from), to: point(layer.to), width: layer.width,
        axisFrom: point(layer.axisFrom), axisTo: point(layer.axisTo), stops: orderedStops(layer.stops),
        ...(layer.cap === undefined ? {} : { cap: capOf(layer.cap) }),
      }
    default:
      throw new Error('Unknown matrix layer type.')
  }
}

function layersOf(value: readonly HiPilerLayer[]): HiPilerLayer[] {
  if (!Array.isArray(value)) throw new Error('Matrix layers must form a list.')
  return Array.from(value, layerOf)
}

function recordOf(value: HiPilerMatrixRecord): HiPilerMatrixRecord {
  if (!object(value) || !id(value.id) || !Array.isArray(value.matrix)) {
    throw new Error('Raw record requires a valid ID and matrix.')
  }
  const columns = value.matrix[0]?.length
  const matrix = Array.from(value.matrix, row => {
    if (!Array.isArray(row) || row.length === 0 || row.length !== columns ||
        ![...row].every(value => value === null || finite(value))) {
      throw new Error('Raw matrices need nonempty equal-length rows with finite or null entries.')
    }
    return [...row]
  })
  return {
    id: value.id, matrix,
    ...(value.annotations === undefined ? {} : { annotations: layersOf(value.annotations) }),
  }
}

function recordOptions(value: HiPilerMatrixOptions, rows: number, columns: number): HiPilerMatrixOptions {
  return {
    ...scaleOf(value),
    ...(value.xEdges === undefined ? {} : { xEdges: edges(value.xEdges, Math.max(1, columns) + 1) }),
    ...(value.yEdges === undefined ? {} : { yEdges: edges(value.yEdges, Math.max(1, rows) + 1) }),
  }
}

function uniformEdges(extent: readonly number[], count: number): number[] {
  const start = extent[0]
  const end = extent[extent.length - 1]
  const length = Math.max(1, count)
  return edges(Array.from({ length: length + 1 }, (_, index) =>
    index === length ? end : start + (end - start) * (index / length),
  ))
}

/** Extrapolate along the first/last interval so measured ends can extend beyond the outer grid edge. */
function axisPosition(axis: readonly number[], logical: number): number {
  const last = axis.length - 1
  if (logical === last) return axis[last]
  const interval = Math.min(last - 1, Math.max(0, Math.floor(logical)))
  const position = axis[interval] + (axis[interval + 1] - axis[interval]) * (logical - interval)
  if (!finite(position)) throw new Error(geometryError)
  return position
}

function createGeometry(layout: Layout, scale: Scale, nullColor: string, layers: LayerGeometry[]) {
  const [left, top, width, height] = layout.frame
  let xMin = left
  let yMin = top
  let xMax = left + width
  let yMax = top + height
  const seen = new Set<string>()
  const x = (logical: number) => axisPosition(layout.xEdges, logical)
  const y = (logical: number) => axisPosition(layout.yEdges, logical)

  function include(left: number, top: number, right: number, bottom: number) {
    if (![left, top, right, bottom].every(finite)) throw new Error(geometryError)
    xMin = Math.min(xMin, left)
    yMin = Math.min(yMin, top)
    xMax = Math.max(xMax, right)
    yMax = Math.max(yMax, bottom)
  }

  function rect([col0, row0, col1, row1]: Box, strokeWidth = 0): Rect {
    const left = x(col0)
    const top = y(row0)
    const right = x(col1)
    const bottom = y(row1)
    const pad = strokeWidth / 2
    if (!positive(right - left) || !positive(bottom - top)) throw new Error(geometryError)
    include(left - pad, top - pad, right + pad, bottom + pad)
    return { x: left, y: top, width: right - left, height: bottom - top }
  }

  function line(from: Point, to: Point, strokeWidth = 0, cap: Cap = 'butt'): Line {
    const x1 = x(from[0])
    const y1 = y(from[1])
    const x2 = x(to[0])
    const y2 = y(to[1])
    const length = Math.hypot(x2 - x1, y2 - y1)
    if (!positive(length)) throw new Error('Segment and gradient axis endpoints must define valid lengths.')
    if (strokeWidth > 0) {
      const half = strokeWidth / 2
      const dx = Math.abs(x2 - x1) / length
      const dy = Math.abs(y2 - y1) / length
      const padX = half * (cap === 'round' ? 1 : dy + (cap === 'square' ? dx : 0))
      const padY = half * (cap === 'round' ? 1 : dx + (cap === 'square' ? dy : 0))
      include(Math.min(x1, x2) - padX, Math.min(y1, y2) - padY, Math.max(x1, x2) + padX, Math.max(y1, y2) + padY)
    }
    return { x1, y1, x2, y2 }
  }

  function addId(layerId: string) {
    if (seen.has(layerId)) throw new Error('Matrix layer IDs must be unique.')
    seen.add(layerId)
  }

  function addCell(row: number, column: number, value: number | null) {
    const id = `cell-${row}-${column}`
    addId(id)
    layers.push({
      kind: 'cell', id, row, column, value, state: stateOf(value), opacity: 1,
      rect: rect([column, row, column + 1, row + 1]),
      fill: value === null ? nullColor : colorForValue(value, scale),
    })
  }

  function addLayer(layer: HiPilerLayer) {
    const { kind, id } = layer
    addId(id)
    switch (kind) {
      case 'cell':
      case 'domain': {
        const { box, value, opacity, outline } = layer
        layers.push({
          kind, id, value, state: stateOf(value), rect: rect(box),
          fill: colorForValue(value, scale), opacity: opacity ?? 1,
          outline: outline && { rect: rect(outline.box ?? box, outline.stroke.width), stroke: outline.stroke },
        })
        break
      }
      case 'loop': {
        const cx = x(layer.center[0])
        const cy = y(layer.center[1])
        const [rx, ry] = layer.radii
        include(cx - rx, cy - ry, cx + rx, cy + ry)
        layers.push({ kind, id, ellipse: { cx, cy, rx, ry }, color: layer.color, opacity: layer.opacity ?? 1 })
        break
      }
      case 'frame':
        layers.push({ kind, id, rect: rect(layer.box, layer.stroke.width), stroke: layer.stroke })
        break
      case 'diagonal':
        layers.push({ kind, id, line: line(layer.from, layer.to, layer.stroke.width, layer.stroke.cap), stroke: layer.stroke })
        break
      case 'flame':
        layers.push({
          kind, id, line: line(layer.from, layer.to, layer.width, layer.cap),
          axis: line(layer.axisFrom, layer.axisTo), width: layer.width, stops: layer.stops, cap: layer.cap ?? 'butt',
        })
        break
    }
  }

  function bounds(): Frame {
    if (!positive(xMax - xMin) || !positive(yMax - yMin)) throw new Error(geometryError)
    return [xMin, yMin, xMax - xMin, yMax - yMin]
  }

  return { addCell, addLayer, bounds }
}

export function hipilerMatrixGeometry(data: HiPilerMatrixData): MatrixGeometry {
  if (!object(data)) throw new Error('Provide matrix input.')
  const layout = layoutOf(data.layout)
  const style = styleOf(data.style)
  const layers: LayerGeometry[] = []
  let recordId: string | null = null
  let state: MatrixGeometry['state']
  let bounds: Frame
  if (data.inputKind === 'record' && data.display === null) {
    const record = recordOf(data.record)
    const rows = record.matrix.length
    const columns = record.matrix[0]?.length ?? 0
    const options = recordOptions(data.options, rows, columns)
    const rawLayout = {
      frame: layout.frame,
      xEdges: options.xEdges ?? uniformEdges(layout.xEdges, columns),
      yEdges: options.yEdges ?? uniformEdges(layout.yEdges, rows),
    }
    const geometry = createGeometry(rawLayout, options, style.nullColor, layers)
    let seenZero = false
    let seenUnknown = false
    let seenValue = false
    record.matrix.forEach((row, rowIndex) => row.forEach((value, column) => {
      if (value === null) seenUnknown = true
      else if (value === 0) seenZero = true
      else seenValue = true
      geometry.addCell(rowIndex, column, value)
    }))
    record.annotations?.forEach(geometry.addLayer)
    recordId = record.id
    state = rows === 0 ? 'empty' : seenValue || (seenZero && seenUnknown) ? 'known' : seenUnknown ? 'unknown' : 'zero'
    bounds = geometry.bounds()
  } else if (data.inputKind === 'display-proxy' && data.record === null && data.options === null && object(data.display)) {
    const geometry = createGeometry(layout, scaleOf(data.display.scale), style.nullColor, layers)
    layersOf(data.display.layers).forEach(geometry.addLayer)
    state = 'display'
    bounds = geometry.bounds()
  } else {
    throw new Error('Supply a valid raw record or source display proxy for the matrix.')
  }
  return { inputKind: data.inputKind, recordId, bounds, viewBox: bounds.join(' '), background: style.background, state, layers }
}

export function hipilerMatrixWithRecord(
  template: HiPilerMatrixData, record: HiPilerMatrixRecord, options: HiPilerMatrixOptions,
): RecordData {
  if (!object(template)) throw new Error('Provide a valid matrix canvas and style.')
  const { frame, xEdges, yEdges } = layoutOf(template.layout)
  const newRecord = recordOf(record)
  const result: RecordData = {
    inputKind: 'record',
    record: newRecord,
    options: recordOptions(options, newRecord.matrix.length, newRecord.matrix[0]?.length ?? 0),
    display: null,
    layout: { frame, xEdges: [xEdges[0], xEdges[xEdges.length - 1]], yEdges: [yEdges[0], yEdges[yEdges.length - 1]] },
    style: styleOf(template.style),
  }
  hipilerMatrixGeometry(result)
  return result
}
