export interface LifeLinesEvent {
  id: string
  start: string | null
  end: string | null
  colorToken: string
  thickness: number
  label?: string
}

export interface LifeLinesRecord {
  id: string
  label?: string
  events: readonly LifeLinesEvent[] | null
}

export interface LifeLinesOptions {
  referenceDate: string
  referenceX: number
  pixelsPerDay: number
  minWidth: number
  pixelSnap: 'none' | 'round'
  colors: readonly { token: string; color: string }[]
}

export interface LifeLinesPresentation {
  top: number
  padding: number
  background: string
}

export type LifeLinesSampling = 'vector' | 'native-grid'

export interface LifeLinesSourceViewport {
  frame: readonly [width: number, height: number]
  transform: readonly [sx: number, sy: number, tx: number, ty: number]
  clipToFrame: boolean
  sampling?: LifeLinesSampling
}

interface Box { x: number; y: number; width: number; height: number }
interface DisplayRect extends Box { color: string }

export interface LifeLinesRawData {
  inputKind: 'record'
  record: LifeLinesRecord | null
  options: LifeLinesOptions
  display: null
  viewport: null
  presentation: LifeLinesPresentation
}

export interface LifeLinesSourceData {
  inputKind: 'source-record'
  record: LifeLinesRecord
  options: LifeLinesOptions
  display: null
  viewport: LifeLinesSourceViewport
  presentation: LifeLinesPresentation
}

export interface LifeLinesDisplayData {
  inputKind: 'display-proxy'
  record: null
  options: null
  display: { rectangles: readonly DisplayRect[] }
  viewport: LifeLinesSourceViewport
  presentation: LifeLinesPresentation
}

export type LifeLinesData = LifeLinesRawData | LifeLinesSourceData | LifeLinesDisplayData

export interface LifeLinesRect extends DisplayRect {
  id: string | null
  start: string | null
  end: string | null
  durationDays: number | null
  point: boolean | null
  label?: string
}

export interface LifeLinesGeometry {
  inputKind: LifeLinesData['inputKind']
  state: 'ready' | 'unknown-record'
  recordId: string | null
  label: string | null
  eventsState: 'known' | 'empty' | 'unknown' | 'display-proxy'
  eventCount: number | null
  unknownEventCount: number | null
  rects: readonly LifeLinesRect[]
  transform: LifeLinesSourceViewport['transform'] | null
  clipToFrame: boolean
  sampling: LifeLinesSampling
  nativeRasterFrame: Box | null
  bounds: Box
  viewBox: string
  style: LifeLinesPresentation
}

function invalid(field: string): never {
  throw new Error(`LifeLines invalid ${field}`)
}

function object(input: unknown, field: string) {
  if (!input || typeof input !== 'object' || Array.isArray(input)) invalid(field)
}

function finite(value: number, field: string) {
  if (!Number.isFinite(value)) invalid(field)
  return value
}

function positive(value: number, field: string) {
  if (finite(value, field) <= 0) invalid(field)
  return value
}

function nonempty(value: string, field: string) {
  if (typeof value !== 'string' || value.trim() === '') invalid(field)
  return value
}

function hex(value: string, field: string) {
  if (typeof value !== 'string' || !/^#[0-9a-f]{6}$/i.test(value)) invalid(field)
  return value
}

function optionalLabel(label: string | undefined, field: string) {
  if (label === undefined) return {}
  if (typeof label !== 'string') invalid(field)
  return { label }
}

function utcDay(value: string, field: string) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) invalid(field)
  const date = Date.parse(`${value}T00:00:00.000Z`)
  if (!Number.isFinite(date) || new Date(date).toISOString().slice(0, 10) !== value) invalid(field)
  return date / 86_400_000
}

function readOptions(input: LifeLinesOptions): LifeLinesOptions {
  object(input, 'options')
  const { referenceDate, referenceX, pixelsPerDay, minWidth, pixelSnap, colors } = input
  if (pixelSnap !== 'none' && pixelSnap !== 'round') invalid('options pixelSnap')
  if (!Array.isArray(colors)) invalid('options colors')
  const tokens = new Set<string>()
  return {
    referenceDate, referenceX: finite(referenceX, 'options referenceX'),
    pixelsPerDay: positive(pixelsPerDay, 'options pixelsPerDay'), minWidth: positive(minWidth, 'options minWidth'),
    pixelSnap, colors: Array.from(colors, entry => {
      object(entry, 'options color')
      const token = nonempty(entry.token, 'options color token')
      if (tokens.has(token)) invalid('duplicate color token')
      tokens.add(token)
      return { token, color: hex(entry.color, 'options color') }
    }),
  }
}

function readRecord(input: LifeLinesRecord | null): LifeLinesRecord | null {
  if (input === null) return null
  object(input, 'record')
  const { id, label, events } = input
  if (events !== null && !Array.isArray(events)) invalid('record events')
  const ids = new Set<string>()
  return {
    id: nonempty(id, 'record id'), ...optionalLabel(label, 'record label'),
    events: events === null ? null : Array.from(events, event => {
      object(event, 'event')
      const eventId = nonempty(event.id, 'event id')
      if (ids.has(eventId)) invalid('duplicate event id')
      ids.add(eventId)
      return {
        id: eventId, start: event.start, end: event.end, colorToken: nonempty(event.colorToken, 'event color token'),
        thickness: positive(event.thickness, 'event thickness'), ...optionalLabel(event.label, 'event label'),
      }
    }),
  }
}

function readPresentation(input: LifeLinesPresentation): LifeLinesPresentation {
  object(input, 'presentation')
  const { top, padding, background } = input
  if (finite(padding, 'presentation padding') < 0) invalid('presentation padding')
  return { top: finite(top, 'presentation top'), padding, background: hex(background, 'presentation background') }
}

function svgNumber(value: number) {
  const rounded = Math.fround(value)
  if (!Number.isFinite(rounded) || (value !== 0 && rounded === 0)) invalid('SVG number')
  return rounded
}

function svgLength(value: number) {
  svgNumber(value)
  // Edge clamps SVGLength attributes even when the supplied number fits Float32.
  if (Math.abs(value) > 33_554_428) invalid('SVG length range')
}

function svgSpan(start: number, end: number) {
  if (svgNumber(start) >= svgNumber(end)) invalid('SVG collapsed span')
  svgNumber(end - start)
}

function checkBox({ x, y, width, height }: Box) {
  const lengths = [x, y, width, height]
  lengths.forEach(svgLength)
  svgSpan(x, x + width)
  svgSpan(y, y + height)
}

function readViewport(input: LifeLinesSourceViewport): LifeLinesSourceViewport {
  object(input, 'source viewport')
  const { frame, transform, clipToFrame, sampling = 'vector' } = input
  if (!Array.isArray(frame) || frame.length !== 2) invalid('source viewport frame')
  if (!Array.isArray(transform) || transform.length !== 4) invalid('source viewport transform')
  if (typeof clipToFrame !== 'boolean') invalid('source viewport clipToFrame')
  if (sampling !== 'vector' && sampling !== 'native-grid') invalid('source viewport sampling')
  if (sampling === 'native-grid' && !clipToFrame) invalid('native-grid sampling requires source frame clipping')
  const width = positive(frame[0], 'source viewport width')
  const height = positive(frame[1], 'source viewport height')
  svgLength(width)
  svgLength(height)
  const [sx, sy, tx, ty] = transform
  positive(sx, 'source viewport sx')
  positive(sy, 'source viewport sy')
  finite(tx, 'source viewport tx')
  finite(ty, 'source viewport ty')
  transform.forEach(svgNumber)
  return { frame: [width, height], transform: [sx, sy, tx, ty], clipToFrame, sampling }
}

function recordRects(record: LifeLinesRecord | null, options: LifeLinesOptions, top: number): LifeLinesRect[] {
  const { referenceDate, referenceX, pixelsPerDay, minWidth, pixelSnap, colors } = options
  const referenceDay = utcDay(referenceDate, 'reference date')
  const palette = new Map(colors.map(({ token, color }) => [token, color]))
  const position = (day: number) => {
    const x = finite(referenceX + (day - referenceDay) * pixelsPerDay, 'SVG date position')
    return pixelSnap === 'round' ? Math.round(x) || 0 : x
  }
  const rects: LifeLinesRect[] = []
  for (const { id, start, end, colorToken, thickness, label } of record?.events ?? []) {
    const color = palette.get(colorToken)
    if (!color) invalid('event color token')
    const startDay = start === null ? null : utcDay(start, 'event start date')
    const endDay = end === null ? null : utcDay(end, 'event end date')
    if (startDay === null || endDay === null) continue
    if (endDay < startDay) invalid('event end precedes start')
    const durationDays = endDay - startDay
    const x = position(startDay)
    const width = Math.max(minWidth, position(endDay) - x)
    rects.push({
      id, start, end, durationDays, point: durationDays === 0, x, y: top, width, height: thickness, color,
      ...optionalLabel(label, 'event label'),
    })
  }
  return rects
}

function displayRects(display: LifeLinesDisplayData['display']): LifeLinesRect[] {
  object(display, 'display-proxy')
  if (!Array.isArray(display.rectangles)) invalid('display-proxy rectangles')
  return Array.from(display.rectangles, rectangle => {
    object(rectangle, 'display-proxy rectangle')
    return {
      id: null, start: null, end: null, durationDays: null, point: null,
      x: finite(rectangle.x, 'display rectangle x'), y: finite(rectangle.y, 'display rectangle y'),
      width: positive(rectangle.width, 'display rectangle width'), height: positive(rectangle.height, 'display rectangle height'),
      color: hex(rectangle.color, 'display rectangle color'),
    }
  })
}

function viewBounds(rects: readonly Box[], viewport: LifeLinesSourceViewport | null, style: LifeLinesPresentation) {
  const frame = viewport?.frame
  const [sx, sy, tx, ty] = viewport?.transform ?? [1, 1, 0, 0]
  let left = frame ? 0 : rects[0]?.x ?? 0
  let top = frame ? 0 : rects[0]?.y ?? style.top
  let right = frame?.[0] ?? left
  let bottom = frame?.[1] ?? top
  for (const rect of rects) {
    checkBox(rect)
    const x1 = rect.x * sx + tx
    const y1 = rect.y * sy + ty
    const x2 = (rect.x + rect.width) * sx + tx
    const y2 = (rect.y + rect.height) * sy + ty
    svgSpan(x1, x2)
    svgSpan(y1, y2)
    if (!viewport?.clipToFrame) {
      left = Math.min(left, x1)
      top = Math.min(top, y1)
      right = Math.max(right, x2)
      bottom = Math.max(bottom, y2)
    }
  }
  const padding = viewport?.clipToFrame ? 0 : style.padding
  const padX = left === right ? Math.max(.5, padding) : padding
  const padY = top === bottom ? Math.max(.5, padding) : padding
  const x = left - padX
  const y = top - padY
  const bounds = { x, y, width: right + padX - x, height: bottom + padY - y }
  checkBox(bounds)
  return bounds
}

function nativeRasterBounds(rects: readonly Box[], viewport: LifeLinesSourceViewport): Box | null {
  const [width, height] = viewport.frame
  const [sx, sy, tx, ty] = viewport.transform
  const margin = 2
  // Retain contributions immediately outside the crop and sample against an opaque border.
  const cropLeft = -tx / sx - margin
  const cropTop = -ty / sy - margin
  const cropRight = (width - tx) / sx + margin
  const cropBottom = (height - ty) / sy + margin
  let left = Infinity
  let top = Infinity
  let right = -Infinity
  let bottom = -Infinity
  for (const rect of rects) {
    const x1 = Math.max(cropLeft, rect.x)
    const y1 = Math.max(cropTop, rect.y)
    const x2 = Math.min(cropRight, rect.x + rect.width)
    const y2 = Math.min(cropBottom, rect.y + rect.height)
    if (x1 >= x2 || y1 >= y2) continue
    left = Math.min(left, x1)
    top = Math.min(top, y1)
    right = Math.max(right, x2)
    bottom = Math.max(bottom, y2)
  }
  if (left === Infinity) return null
  const x = Math.floor(left) - margin
  const y = Math.floor(top) - margin
  const tile = { x, y, width: Math.ceil(right) + margin - x, height: Math.ceil(bottom) + margin - y }
  checkBox(tile)
  svgSpan(x * sx + tx, (x + tile.width) * sx + tx)
  svgSpan(y * sy + ty, (y + tile.height) * sy + ty)
  return tile
}

export function lifelinesGeometry(data: LifeLinesData): LifeLinesGeometry {
  object(data, 'data')
  const style = readPresentation(data.presentation)
  const inputKind = data.inputKind
  let viewport: LifeLinesSourceViewport | null = null
  let record: LifeLinesRecord | null = null
  let rects: LifeLinesRect[]
  if (inputKind === 'display-proxy') {
    if (data.record !== null || data.options !== null) invalid('display-proxy record or options')
    viewport = readViewport(data.viewport)
    rects = displayRects(data.display)
  } else if (inputKind === 'record' || inputKind === 'source-record') {
    if (data.display !== null) invalid('record display')
    if (inputKind === 'source-record') {
      if (data.record === null) invalid('source record')
      viewport = readViewport(data.viewport)
    } else if (data.viewport !== null) invalid('raw viewport')
    record = readRecord(data.record)
    rects = recordRects(record, readOptions(data.options), style.top)
  } else invalid('inputKind')

  const bounds = viewBounds(rects, viewport, style)
  const eventCount = record?.events?.length ?? null
  const eventsState = inputKind === 'display-proxy' ? 'display-proxy' :
    eventCount === null ? 'unknown' : eventCount === 0 ? 'empty' : 'known'
  const sampling = viewport?.sampling ?? 'vector'
  const nativeRasterFrame = viewport?.sampling === 'native-grid' ? nativeRasterBounds(rects, viewport) : null
  return {
    inputKind, state: record || inputKind === 'display-proxy' ? 'ready' : 'unknown-record',
    recordId: record?.id ?? null, label: record?.label ?? null, eventsState, eventCount,
    unknownEventCount: eventCount === null ? null : eventCount - rects.length,
    rects, transform: viewport?.transform ?? null, clipToFrame: viewport?.clipToFrame ?? false,
    sampling, nativeRasterFrame,
    bounds, viewBox: [bounds.x, bounds.y, bounds.width, bounds.height].join(' '), style,
  }
}

/** Copy shared presentation and caller data while discarding all source-specific input. */
export function lifelinesWithRecord(template: LifeLinesData, record: LifeLinesRecord | null, options: LifeLinesOptions): LifeLinesRawData {
  object(template, 'replacement template')
  const result: LifeLinesRawData = {
    inputKind: 'record', record: readRecord(record), options: readOptions(options), display: null, viewport: null,
    presentation: readPresentation(template.presentation),
  }
  lifelinesGeometry(result)
  return result
}
