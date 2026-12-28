export type EditHistoryStage = 'content' | 'editor' | 'representative' | 'aggregate'
export type EditHistoryEditType = 'modify' | 'insert' | 'delete' | 'move'

export interface EditHistoryEditor {
  id: string
  revisionCount: number | null
  representative: { type: EditHistoryEditType | null; byteDelta: number | null } | null
}

export interface EditHistoryRecord {
  id: string
  editors: readonly EditHistoryEditor[] | null
}

export interface EditHistoryOptions {
  /** Layout-area units assigned to a byte or to an additional revision. */
  byteArea: number
  revisionArea: number
  minMarkRadius: number
  gap: number
  padding: number
}

interface Circle {
  x: number
  y: number
  radius: number
  fill: string
  /** A separately painted source disk can end inside the enclosing rim. */
  fillRadius?: number
  edge: { color: string; width: number } | null
}

interface ObservedEditor {
  id: string
  representative: Circle
  halo: Circle | null
}

interface EditHistorySource {
  id: string
  stage: EditHistoryStage
  frame: readonly [number, number]
  cluster: Circle
  editors: readonly ObservedEditor[]
}

export interface EditHistoryAggregateRawData {
  inputKind: 'record'
  record: EditHistoryRecord | null
  options: EditHistoryOptions
  source: null
}

export interface EditHistoryAggregateSourceData {
  inputKind: 'display-proxy'
  record: null
  options: null
  source: EditHistorySource
}

export type EditHistoryAggregateData = EditHistoryAggregateRawData | EditHistoryAggregateSourceData

interface EditorGeometry {
  id: string
  byteDelta: number | null
  revisionCount: number | null
  editType: EditHistoryEditType | null
  representative: Circle | null
  halo: Circle | null
  icon: 'plus' | 'cross' | null
}

interface EditHistoryGeometry {
  inputKind: EditHistoryAggregateData['inputKind']
  state: 'ready' | 'empty' | 'unknown-record' | 'unknown-editors'
  id: string | null
  stage: EditHistoryStage
  viewBox: string
  cluster: Circle | null
  editors: readonly EditorGeometry[]
}

const stableColor = '#657184'
const insertColor = '#c85051'
const deleteColor = '#4381ad'
const moveColor = '#458b58'
const stages = ['content', 'editor', 'representative', 'aggregate']
const editTypes = ['modify', 'insert', 'delete', 'move']

function requireValue(condition: unknown, field: string): asserts condition {
  if (!condition) throw new Error(`Edit-History invalid ${field}`)
}

function idValue(id: string) {
  requireValue(typeof id === 'string' && id.trim() !== '', 'identity')
  return id
}

function validCoordinate(value: number) {
  return Number.isFinite(value) && Math.abs(value) <= 16_000_000 && (value === 0 || Math.fround(value) !== 0)
}

function rgb(color: string) {
  return typeof color === 'string' && /^#[0-9a-f]{6}$/i.test(color)
}

function validateCircle(circle: Circle) {
  requireValue(circle && [circle.x, circle.y, circle.radius].every(validCoordinate) && circle.radius > 0 &&
    Math.fround(circle.x - circle.radius) < Math.fround(circle.x + circle.radius) &&
    Math.fround(circle.y - circle.radius) < Math.fround(circle.y + circle.radius) && rgb(circle.fill), 'circle geometry')
  if (circle.fillRadius !== undefined) {
    requireValue(validCoordinate(circle.fillRadius) && circle.fillRadius > 0 && circle.fillRadius <= circle.radius, 'circle fill radius')
  }
  if (circle.edge !== null) {
    requireValue(circle.edge && rgb(circle.edge.color) && validCoordinate(circle.edge.width) &&
      circle.edge.width > 0 && circle.edge.width < circle.radius, 'circle edge')
  }
  return { ...circle, edge: circle.edge === null ? null : { ...circle.edge } }
}

function observed(input: EditHistoryAggregateSourceData): EditHistoryGeometry {
  requireValue(input.record === null && input.options === null && input.source, 'display-proxy')
  const { id, stage, frame, cluster, editors } = input.source
  requireValue(stages.includes(stage) && Array.isArray(frame) && frame.length === 2 &&
    frame.every(dimension => validCoordinate(dimension) && dimension > 0) &&
    Array.isArray(editors), 'source frame/stage')
  const placed = editors.map(editor => ({
    id: idValue(editor.id), byteDelta: null, revisionCount: null, editType: null, icon: null,
    representative: validateCircle(editor.representative),
    halo: editor.halo === null ? null : validateCircle(editor.halo),
  }))
  requireValue(new Set(placed.map(editor => editor.id)).size === placed.length, 'duplicate source editor')
  return { inputKind: 'display-proxy', state: 'ready', id: idValue(id), stage, viewBox: `0 0 ${frame.join(' ')}`,
    cluster: validateCircle(cluster), editors: placed }
}

function readEditor(editor: EditHistoryEditor, options: EditHistoryOptions) {
  requireValue(editor && typeof editor === 'object', 'editor')
  const { id, revisionCount, representative } = editor
  idValue(id)
  requireValue(revisionCount === null || (Number.isSafeInteger(revisionCount) && revisionCount >= 0), 'revisionCount')
  requireValue(representative === null || representative && typeof representative === 'object', 'representative')
  requireValue(revisionCount !== 0 || representative === null, 'revisionCount is zero with a representative')
  const editType = representative?.type ?? null
  requireValue(representative === null || representative.type === null || editTypes.includes(representative.type), 'edit type')
  const byteDelta = representative === null ? null : representative.byteDelta
  requireValue(byteDelta === null || (Number.isSafeInteger(byteDelta) &&
    (editType !== 'insert' || byteDelta >= 0) && (editType !== 'delete' || byteDelta <= 0)), 'byteDelta')
  const representativeRadius = byteDelta === null ? 0 :
    Math.max(options.minMarkRadius, Math.sqrt(Math.abs(byteDelta) / Math.PI * options.byteArea))
  const extra = revisionCount === null ? 0 : Math.max(0, revisionCount - 1)
  const haloRadius = extra === 0 || options.revisionArea === 0 ? 0 :
    Math.hypot(representativeRadius, Math.sqrt(extra / Math.PI * options.revisionArea))
  const color = editType === 'move' ? moveColor : editType === 'insert' ? insertColor :
    editType === 'delete' ? deleteColor : byteDelta === null || byteDelta === 0 ? stableColor :
    byteDelta > 0 ? insertColor : deleteColor
  const icon = editType === 'insert' ? 'plus' as const : editType === 'delete' ? 'cross' as const : null
  return { id, revisionCount, byteDelta, editType, representativeRadius, haloRadius, color, icon,
    radius: Math.max(representativeRadius, haloRadius) }
}

function raw(input: EditHistoryAggregateRawData): EditHistoryGeometry {
  const empty = { inputKind: 'record', stage: 'aggregate', viewBox: '-1 -1 2 2', cluster: null, editors: [] } as const
  const { options, record } = input
  requireValue(input.source === null && options && [options.byteArea, options.revisionArea, options.minMarkRadius,
    options.gap, options.padding].every(value => Number.isFinite(value) && value >= 0), 'options')
  if (record === null) return { ...empty, id: null, state: 'unknown-record' }
  requireValue(record, 'record')
  const id = idValue(record.id)
  if (record.editors === null) return { ...empty, id, state: 'unknown-editors' }
  requireValue(Array.isArray(record.editors), 'editors')
  const entries = Array.from(record.editors, editor => readEditor(editor, options))
  requireValue(new Set(entries.map(editor => editor.id)).size === entries.length, 'duplicate editor')
  const painted = entries.filter(editor => editor.radius > 0)
  const maxRadius = painted.reduce((maximum, editor) => Math.max(maximum, editor.radius), 0)
  // Equal angular spacing bounds even the largest pair and keeps every editor wholly in the cluster.
  const orbit = painted.length <= 1 ? 0 : (maxRadius + options.gap / 2) / Math.sin(Math.PI / painted.length)
  const extent = orbit + maxRadius + options.padding
  requireValue(validCoordinate(extent), 'packing geometry')
  let position = 0
  const placed = entries.map(({ id, revisionCount, byteDelta, editType, representativeRadius, haloRadius, color, icon, radius }) => {
    const angle = radius > 0 ? position++ * 2 * Math.PI / painted.length - Math.PI / 2 : 0
    const x = orbit * Math.cos(angle)
    const y = orbit * Math.sin(angle)
    return {
      id, revisionCount, byteDelta, editType, icon,
      representative: representativeRadius === 0 ? null : validateCircle({ x, y, radius: representativeRadius, fill: color, edge: null }),
      halo: haloRadius === 0 ? null : validateCircle({ x, y, radius: haloRadius, fill: '#c7daeb', edge: null }),
    }
  })
  if (painted.length === 0) return { ...empty, id, state: 'empty', editors: placed }
  const cluster = validateCircle({ x: 0, y: 0, radius: extent, fill: '#f1f7fb',
    edge: { color: '#4e83a6', width: Math.min(extent / 6, .35) } })
  const bounds = extent + cluster.edge!.width
  return { ...empty, id, state: 'ready', viewBox: `${-bounds} ${-bounds} ${2 * bounds} ${2 * bounds}`, cluster, editors: placed }
}

export function editHistoryAggregateGeometry(input: EditHistoryAggregateData): EditHistoryGeometry {
  requireValue(input && (input.inputKind === 'display-proxy' || input.inputKind === 'record'), 'input')
  return input.inputKind === 'display-proxy' ? observed(input) : raw(input)
}
