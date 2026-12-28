type Pair = readonly [number, number]
type Box = readonly [number, number, number, number]
type RGB = readonly [number, number, number]
type Operation = 'set' | 'and' | 'or'
type Present = boolean | null

export interface OnSetPixelLayerLayout {
  frame: Pair
  columns: readonly Pair[]
  rows: readonly Pair[]
}

export interface OnSetPixelLayerRecord {
  operation: Operation
  operands: readonly { label: string; cells: readonly (readonly Present[])[] }[]
  focusedCell?: Pair | null
  focusedLabel?: string | null
}

export interface OnSetCellObservation {
  present: Present
  level: number | null
}

interface BorderObservation {
  bounds: Box
  rgb: RGB
  lineWidth: number
}

interface OnSetPixelLayerObservation {
  operation: Operation
  operandCount: number
  operandLabels: readonly string[]
  cells: readonly (readonly OnSetCellObservation[])[]
  focusedCell: Pair | null
  focusedLabel: string | null
  printedPresentCount: number | null
  palette: Readonly<Record<string, RGB>>
  highlightRgb: RGB
  border: BorderObservation | null
}

export type OnSetPixelLayerInput =
  | { inputKind: 'display-proxy'; layout: OnSetPixelLayerLayout; sourceKey: string
    display: OnSetPixelLayerObservation; record: null }
  | { inputKind: 'record'; layout: OnSetPixelLayerLayout; record: OnSetPixelLayerRecord | null }

const operations = new Set<Operation>(['set','and','or'])
const finite = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x)
const pair = (v: unknown): v is Pair => Array.isArray(v) && v.length === 2 && v.every(finite)
const UNKNOWN = '#2e3036'
const BACKGROUND = '#000302'
const HIGHLIGHT = '#fff'

function color(rgb: RGB) {
  if (!Array.isArray(rgb) || rgb.length !== 3 || rgb.some(v => !Number.isInteger(v) || v < 0 || v > 255)) {
    throw new Error('Invalid OnSet RGB')
  }
  return `rgb(${rgb.join(',')})`
}

function layoutGeometry(layout: OnSetPixelLayerLayout) {
  const { frame, columns, rows } = layout
  if (!pair(frame) || frame.some(n => n <= 0)) throw new Error('Invalid OnSet frame')
  for (const [items, limit] of [[columns,frame[0]],[rows,frame[1]]] as const) {
    if (!Array.isArray(items) || items.length === 0 ||
        items.some((slot,i) => !pair(slot) || slot[0] < 0 || slot[1] > limit ||
          slot[1] <= slot[0] || (i > 0 && slot[0] < items[i-1]![1]))) {
      throw new Error('Invalid OnSet grid intervals')
    }
  }
  return [rows.length,columns.length] as const
}

function checkOperation(operation: Operation, count: number) {
  if (!operations.has(operation) || !Number.isSafeInteger(count) ||
      (operation === 'set' ? count !== 1 : count < 2)) throw new Error('Invalid OnSet operation or operands')
}

function checkFocus(focus: Pair | null | undefined, label: string | null | undefined, count: Pair) {
  if ((label != null && (typeof label !== 'string' || !label.trim())) ||
      (focus != null && (!pair(focus) || focus.some((v,i) => !Number.isInteger(v) || v < 0 || v >= count[i]!)))) {
    throw new Error('Invalid focused element')
  }
}

function grid<T>(cells: readonly (readonly T[])[], [n,m]: Pair, valid: (value: T) => boolean) {
  if (!Array.isArray(cells) || cells.length !== n ||
      cells.some(row => !Array.isArray(row) || row.length !== m || Array.from(row).some(v => !valid(v)))) {
    throw new Error('Invalid OnSet data grid')
  }
}

function combine(operation: Operation, values: readonly Present[]): OnSetCellObservation {
  const known = !values.includes(null)
  if (operation === 'or') {
    const hits = values.filter(v => v === true).length
    return { present: hits > 0 ? true : known ? false : null, level: known ? hits : null }
  }
  const present = values.includes(false) ? false : known ? true : null
  return { present, level: present === null ? null : Number(present) }
}

function source(data: OnSetPixelLayerObservation, size: Pair) {
  const { operation, operandCount, operandLabels, focusedCell, focusedLabel, printedPresentCount } = data
  checkOperation(operation,operandCount)
  checkFocus(focusedCell,focusedLabel,size)
  if (!Array.isArray(operandLabels) || operandLabels.length !== operandCount ||
      operandLabels.some(label => typeof label !== 'string' || !label.trim())) throw new Error('Invalid source operand names')
  const max = operation === 'or' ? operandCount : 1
  grid(data.cells,size,c => c !== null && typeof c === 'object' &&
    [true,false,null].includes(c.present) && (c.level === null ? c.present !== false :
      Number.isInteger(c.level) && c.level >= 0 && c.level <= max && c.present === (c.level > 0)))
  const seen = data.cells.flat().filter(c => c.present === true).length
  if (printedPresentCount !== null && printedPresentCount !== seen) throw new Error('Published OnSet count disagrees with grid')
  return { operation, operandCount, focusedCell, focusedLabel, printedPresentCount,
    values: data.cells, operandLabels, highlight: color(data.highlightRgb), background: color(data.palette[0]!),
    fill: (level: number) => color(data.palette[level]!), border: data.border, state: 'display' }
}

function raw(record: OnSetPixelLayerRecord | null, size: Pair) {
  const missing = record === null
  const operation = record?.operation ?? 'set'
  const operands = record?.operands ?? []
  const { focusedCell, focusedLabel } = record ?? {}
  if (!missing) checkOperation(operation,operands.length)
  checkFocus(focusedCell,focusedLabel,size)
  for (const o of operands) {
    if (typeof o.label !== 'string' || !o.label.trim()) throw new Error('Invalid operand name')
    grid(o.cells,size,v => v === null || typeof v === 'boolean')
  }
  const values = Array.from({length:size[0]},(_,r) => Array.from({length:size[1]},(_,c) =>
    missing ? { present:null, level:null } : combine(operation,operands.map(o => o.cells[r]![c]!))))
  const flat = values.flat()
  const state = missing || flat.every(c => c.present === null) ? 'unknown'
    : flat.some(c => c.level === null) ? 'partial' : flat.every(c => c.present === false) ? 'empty' : 'ready'
  function fill(level: number) {
    if (operation === 'set') return '#6ca4db'
    if (operation === 'and') return '#a0ce41'
    const hue = level/operands.length
    return color([Math.round(242*hue),Math.round(234*hue),Math.round(61*hue)])
  }
  return { operation, operandCount:operands.length, focusedCell, focusedLabel, state, values, fill,
    operandLabels:operands.map(o => o.label), highlight:HIGHLIGHT, background:BACKGROUND,
    printedPresentCount:null, border:null }
}

function borderGeometry(border: BorderObservation | null) {
  if (border === null) return null
  const [x,y,r,b] = border.bounds
  if (![x,y,r,b,border.lineWidth].every(finite) || r <= x || b <= y || border.lineWidth <= 0) {
    throw new Error('Invalid OnSet border')
  }
  return { x,y,width:r-x,height:b-y,stroke:color(border.rgb),lineWidth:border.lineWidth }
}

export function onSetPixelLayerGeometry(data: OnSetPixelLayerInput) {
  if (!data || !['record','display-proxy'].includes(data.inputKind)) throw new Error('Invalid OnSet mode')
  const size = layoutGeometry(data.layout)
  if (data.inputKind==='display-proxy' && (!data.sourceKey || !data.display || data.record !== null)) {
    throw new Error('Invalid OnSet source input')
  }
  const value = data.inputKind==='display-proxy' ? source(data.display,size) : raw(data.record,size)
  const { columns, rows, frame } = data.layout
  const cells = value.values.flatMap((row,r) => row.map(({present,level},c) => {
    const highlighted = present === true && value.focusedCell?.[0] === r && value.focusedCell[1] === c
    const [x,right] = columns[c]!
    const [y,bottom] = rows[r]!
    const visible = present !== false
    const fill = highlighted ? value.highlight : level === null ? UNKNOWN : visible ? value.fill(level) : value.background
    return { row:r,column:c, present,level,highlighted,visible,fill, x,y,width:right-x,height:bottom-y }
  }))
  const presentCount = cells.some(c => c.present === null) ? null : cells.filter(c => c.present).length
  return { cells, frame, presentCount, border:borderGeometry(value.border),
    operation:value.operation, operandCount:value.operandCount, operandLabels:value.operandLabels,
    focusedLabel:value.focusedLabel, printedPresentCount:value.printedPresentCount,
    background:value.background, state:value.state, inputKind:data.inputKind,
    sourceKey:data.inputKind==='display-proxy' ? data.sourceKey : undefined }
}
