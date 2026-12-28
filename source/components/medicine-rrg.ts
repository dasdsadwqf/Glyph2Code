export type MedicineRrgRole = 'physician' | 'patient' | 'medicine'
export type MedicineRrgPrescription = Record<MedicineRrgRole, string>
export type MedicineRrgSelections = Record<MedicineRrgRole, readonly string[] | null>

interface Focus {
  role: MedicineRrgRole
  id: string
}

export interface MedicineRrgRecord {
  id: string
  focus: Focus
  prescriptions: readonly MedicineRrgPrescription[] | null
  selections: MedicineRrgSelections
}

export interface MedicineRrgStyle {
  slotWidth: number
  fullHeight: number
  minHeight: number
  heightPolicy: 'floor' | 'offset'
  gap: number
  padding: number
  background: string
  colors: Record<MedicineRrgRole, string>
  cellStrokeColors: readonly [string, string]
  cellStrokeWidth: number
  strongStrokeWidth: number
  strongStrokeColor: string
}

export interface MedicineRrgViewport {
  frame: readonly [width: number, height: number]
  transform: readonly [sx: number, sy: number, tx: number, ty: number]
  clipToFrame: true
}

export interface MedicineRrgRecordData {
  inputKind: 'record'
  record: MedicineRrgRecord | null
  style: MedicineRrgStyle
  sourceViewport: null
}

export interface MedicineRrgSourceData {
  inputKind: 'source-record'
  record: MedicineRrgRecord
  style: MedicineRrgStyle
  sourceViewport: MedicineRrgViewport
}

export type MedicineRrgData = MedicineRrgRecordData | MedicineRrgSourceData

interface Rect { x: number; y: number; width: number; height: number }

export interface MedicineRrgCell {
  role: MedicineRrgRole
  state: 'known' | 'unknown' | 'no-selection'
  selectedCount: number | null
  relatedCount: number | null
  fraction: number | null
  rect: Rect | null
  fill: string
  stroke: string
}

export interface MedicineRrgGeometry {
  inputKind: MedicineRrgData['inputKind']
  state: 'known' | 'unknown'
  recordId: string | null
  focus: Focus | null
  cells: readonly MedicineRrgCell[]
  uniquePrescriptionCount: number | null
  strong: boolean | null
  strongRect: Rect | null
  style: MedicineRrgStyle
  bounds: Rect
  viewBox: string
  transform: MedicineRrgViewport['transform'] | null
  clipToFrame: boolean
}

const slots = {
  physician: ['patient', 'medicine'],
  patient: ['physician', 'medicine'],
  medicine: ['physician', 'patient'],
} as const satisfies Record<MedicineRrgRole, readonly [MedicineRrgRole, MedicineRrgRole]>

function requireValue(condition: unknown, field: string): asserts condition {
  if (!condition) throw new TypeError(`Medicine RRG invalid ${field}`)
}

function object(value: unknown, field: string) {
  requireValue(value !== null && typeof value === 'object' && !Array.isArray(value), field)
}

function id(value: string, field: string) {
  requireValue(typeof value === 'string' && value.trim().length > 0, field)
  return value
}

function number(value: number, field: string, minimum = 0) {
  requireValue(Number.isFinite(value) && value >= minimum, field)
  return value
}

function color(value: string, field: string) {
  requireValue(typeof value === 'string' && /^#[\da-f]{6}$/i.test(value), field)
  return value
}

function svgNumber(value: number) {
  const rounded = Math.fround(value)
  requireValue(Number.isFinite(rounded) && (value === 0 || rounded !== 0), 'SVG number')
  return rounded
}

function svgLength(value: number) {
  const rounded = svgNumber(value)
  // Chromium Edge clamps SVGLength attributes even when the number fits Float32.
  requireValue(Math.abs(value) <= 33_554_428, 'SVG length range')
  return rounded
}

function checkSpan(start: number, end: number) {
  requireValue(svgNumber(start) < svgNumber(end), 'SVG collapsed span')
}

function checkRect(rect: Rect, transform: MedicineRrgGeometry['transform'] = null) {
  // Check the span after each SVGLength is parsed to Float32.
  const x = svgLength(rect.x)
  const y = svgLength(rect.y)
  const right = svgNumber(x + svgLength(rect.width))
  const bottom = svgNumber(y + svgLength(rect.height))
  requireValue(x < right && y < bottom, 'SVG collapsed span')
  if (transform) {
    const [sx, sy, tx, ty] = transform.map(svgNumber)
    checkSpan(x * sx + tx, right * sx + tx)
    checkSpan(y * sy + ty, bottom * sy + ty)
  }
}

function readStyle(style: MedicineRrgStyle): MedicineRrgStyle {
  object(style, 'style')
  object(style.colors, 'style.colors')
  const { heightPolicy, cellStrokeColors, background } = style
  requireValue(heightPolicy === 'floor' || heightPolicy === 'offset', 'style.heightPolicy')
  requireValue(Array.isArray(cellStrokeColors) && cellStrokeColors.length === 2, 'style.cellStrokeColors')
  const slotWidth = number(style.slotWidth, 'style.slotWidth')
  const fullHeight = number(style.fullHeight, 'style.fullHeight')
  const minHeight = number(style.minHeight, 'style.minHeight')
  requireValue(slotWidth > 0 && fullHeight > 0 && minHeight <= fullHeight, 'style dimensions')
  return {
    slotWidth, fullHeight, minHeight, heightPolicy,
    gap: number(style.gap, 'style.gap'), padding: number(style.padding, 'style.padding'),
    background: background === 'none' ? 'none' : color(background, 'style.background'),
    colors: {
      physician: color(style.colors.physician, 'style.colors.physician'),
      patient: color(style.colors.patient, 'style.colors.patient'),
      medicine: color(style.colors.medicine, 'style.colors.medicine'),
    },
    cellStrokeColors: [color(cellStrokeColors[0], 'style.cellStrokeColors[0]'), color(cellStrokeColors[1], 'style.cellStrokeColors[1]')],
    cellStrokeWidth: number(style.cellStrokeWidth, 'style.cellStrokeWidth'),
    strongStrokeWidth: number(style.strongStrokeWidth, 'style.strongStrokeWidth'),
    strongStrokeColor: color(style.strongStrokeColor, 'style.strongStrokeColor'),
  }
}

function readIds(value: readonly string[] | null, role: MedicineRrgRole) {
  if (value === null) return null
  requireValue(Array.isArray(value), `record.selections.${role}`)
  return [...new Set(Array.from(value, item => id(item, `record.selections.${role} ID`)))]
}

function readPrescriptions(value: MedicineRrgRecord['prescriptions']) {
  if (value === null) return null
  requireValue(Array.isArray(value), 'record.prescriptions')
  const unique = new Map<string, MedicineRrgPrescription>()
  for (const item of value) {
    object(item, 'prescription')
    const physician = id(item.physician, 'prescription physician ID')
    const patient = id(item.patient, 'prescription patient ID')
    const medicine = id(item.medicine, 'prescription medicine ID')
    unique.set(JSON.stringify([physician, patient, medicine]), { physician, patient, medicine })
  }
  return [...unique.values()]
}

function readRecord(record: MedicineRrgRecord | null): MedicineRrgRecord | null {
  if (record === null) return null
  object(record, 'record')
  object(record.focus, 'record.focus')
  const { role } = record.focus
  requireValue(role === 'physician' || role === 'patient' || role === 'medicine', 'record.focus.role')
  object(record.selections, 'record.selections')
  return {
    id: id(record.id, 'record ID'),
    focus: { role, id: id(record.focus.id, 'record.focus ID') },
    prescriptions: readPrescriptions(record.prescriptions),
    selections: {
      physician: readIds(record.selections.physician, 'physician'),
      patient: readIds(record.selections.patient, 'patient'),
      medicine: readIds(record.selections.medicine, 'medicine'),
    },
  }
}

function readViewport(data: MedicineRrgData): MedicineRrgViewport | null {
  requireValue(data.inputKind === 'record' || data.inputKind === 'source-record', 'inputKind')
  if (data.inputKind === 'record') {
    requireValue(data.sourceViewport === null, 'record sourceViewport')
    return null
  }
  const viewport = data.sourceViewport
  object(viewport, 'sourceViewport')
  const { frame, transform, clipToFrame } = viewport
  requireValue(Array.isArray(frame) && frame.length === 2 && clipToFrame === true, 'sourceViewport frame')
  const width = number(frame[0], 'sourceViewport width')
  const height = number(frame[1], 'sourceViewport height')
  requireValue(width > 0 && height > 0, 'sourceViewport dimensions')
  requireValue(Array.isArray(transform) && transform.length === 4, 'sourceViewport transform')
  const sx = number(transform[0], 'sourceViewport sx')
  const sy = number(transform[1], 'sourceViewport sy')
  const tx = number(transform[2], 'sourceViewport tx', -Infinity)
  const ty = number(transform[3], 'sourceViewport ty', -Infinity)
  requireValue(sx > 0 && sy > 0, 'sourceViewport scale')
  return { frame: [width, height], transform: [sx, sy, tx, ty], clipToFrame: true }
}

function cellHeight(fraction: number, style: MedicineRrgStyle) {
  const { heightPolicy, fullHeight, minHeight } = style
  if (fraction === 1) return fullHeight
  return heightPolicy === 'offset'
    ? minHeight + fraction * (fullHeight - minHeight)
    : Math.max(minHeight, fraction * fullHeight)
}

function relations(record: MedicineRrgRecord, style: MedicineRrgStyle) {
  const { focus, prescriptions, selections } = record
  const [leftRole, rightRole] = slots[focus.role]
  const toSet = (ids: readonly string[] | null) => ids === null ? null : new Set(ids)
  const left = toSet(selections[leftRole])
  const right = toSet(selections[rightRole])
  const leftHits = new Set<string>()
  const rightHits = new Set<string>()
  const pairs = new Map<string, Set<string>>()
  for (const prescription of prescriptions ?? []) {
    if (prescription[focus.role] !== focus.id) continue
    const a = prescription[leftRole]
    const b = prescription[rightRole]
    const hasLeft = left?.has(a)
    const hasRight = right?.has(b)
    if (hasLeft) leftHits.add(a)
    if (hasRight) rightHits.add(b)
    if (hasLeft && hasRight) {
      let matches = pairs.get(a)
      if (!matches) pairs.set(a, matches = new Set())
      matches.add(b)
    }
  }

  function cell(role: MedicineRrgRole, selected: Set<string> | null, hits: Set<string>, slot: 0 | 1): MedicineRrgCell {
    const selectedCount = selected?.size ?? null
    const state = selectedCount === 0 ? 'no-selection' : selected === null || prescriptions === null ? 'unknown' : 'known'
    const relatedCount = state === 'known' ? hits.size : null
    const fraction = relatedCount === null ? null : relatedCount / selected!.size
    let rect: Rect | null = null
    if (fraction !== null && fraction > 0) {
      const height = cellHeight(fraction, style)
      rect = { x: slot * (style.slotWidth + style.gap), y: style.fullHeight - height, width: style.slotWidth, height }
    }
    return { role, state, selectedCount, relatedCount, fraction, rect, fill: style.colors[role], stroke: style.cellStrokeColors[slot] }
  }

  // All entries in pairs are selected focal triples, so cardinality proves coverage.
  const strong = prescriptions === null || !left?.size || !right?.size ? null
    : pairs.size === left.size && Array.from(pairs.values()).every(matches => matches.size === right.size)
  return { strong, cells: [cell(leftRole, left, leftHits, 0), cell(rightRole, right, rightHits, 1)] }
}

function deriveGeometry(record: MedicineRrgRecord | null, style: MedicineRrgStyle, viewport: MedicineRrgViewport | null): MedicineRrgGeometry {
  const { slotWidth, fullHeight, gap } = style
  const width = slotWidth * 2 + gap
  const transform = viewport?.transform ?? null
  svgLength(style.cellStrokeWidth)
  svgLength(style.strongStrokeWidth)
  checkRect({ x: 0, y: 0, width: slotWidth, height: fullHeight }, transform)
  checkRect({ x: slotWidth + gap, y: 0, width: slotWidth, height: fullHeight }, transform)
  const border = Math.max(style.cellStrokeWidth, style.strongStrokeWidth) / 2 + style.padding
  const bounds = viewport ? { x: 0, y: 0, width: viewport.frame[0], height: viewport.frame[1] }
    : { x: border === 0 ? 0 : -border, y: border === 0 ? 0 : -border, width: width + 2 * border, height: fullHeight + 2 * border }
  checkRect(bounds)
  const { cells, strong } = record ? relations(record, style) : { cells: [], strong: null }
  for (const cell of cells) {
    if (cell.rect) checkRect(cell.rect, transform)
  }
  const strongRect = strong ? { x: 0, y: 0, width, height: fullHeight } : null
  if (strongRect) checkRect(strongRect, transform)
  return {
    inputKind: viewport ? 'source-record' : 'record', state: record ? 'known' : 'unknown',
    recordId: record?.id ?? null, focus: record?.focus ?? null, cells,
    uniquePrescriptionCount: record?.prescriptions?.length ?? null,
    strong, strongRect, style, bounds,
    viewBox: [bounds.x, bounds.y, bounds.width, bounds.height].join(' '), transform, clipToFrame: viewport !== null,
  }
}

export function medicineRrgGeometry(data: MedicineRrgData): MedicineRrgGeometry {
  object(data, 'data')
  const viewport = readViewport(data)
  const record = readRecord(data.record)
  requireValue(record !== null || viewport === null, 'source record')
  return deriveGeometry(record, readStyle(data.style), viewport)
}

export function medicineRrgWithRecord(template: MedicineRrgData, record: MedicineRrgRecord | null): MedicineRrgRecordData {
  object(template, 'template')
  const style = readStyle(template.style)
  const adapted = readRecord(record)
  deriveGeometry(adapted, style, null)
  return { inputKind: 'record', record: adapted, style, sourceViewport: null }
}
