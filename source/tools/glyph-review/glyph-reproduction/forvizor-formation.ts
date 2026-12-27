type Point = [x: number, y: number]
type Frame = [width: number, height: number]
type Player = { id: string; x: number | null; y: number | null }

export interface ForVizorFormationRecord {
  id: string
  team: string | null
  players: Player[] | null
  boundaryPlayerIds: string[] | null
}

export interface ForVizorDisplay {
  id: string
  team: string | null
  players: { id: string; x: number; y: number }[]
  boundaryPlayerIds: string[]
}

export interface ForVizorOptions {
  xDomain: [low: number, high: number]
  yDomain: [low: number, high: number]
  frame: Frame
  padding: number
  yDown: boolean
}

export interface ForVizorStyle {
  nodeRadius: number
  outlineWidth: number
  nodeFill: string
  outlineFill: string
  outlineStroke: string
  teamColors: Record<string, string>
  unknownBackground: string
}

export interface ForVizorSourceViewport {
  frame: Frame
  transform: [sx: number, sy: number, tx: number, ty: number]
  clipToFrame: true
}

export interface ForVizorFormationData {
  inputKind: 'record' | 'display-proxy'
  record: ForVizorFormationRecord | null
  display: ForVizorDisplay | null
  options: ForVizorOptions
  style: ForVizorStyle
  sourceViewport: ForVizorSourceViewport | null
}

interface Node { id: string; cx: number; cy: number }
interface Boundary { playerIds: string[]; points: Point[] }

export interface ForVizorFormationGeometry {
  inputKind: ForVizorFormationData['inputKind']
  state: 'known' | 'unknown' | 'partial'
  recordId: string | null
  team: string | null
  teamKnown: boolean
  background: string
  playersState: 'known' | 'unknown'
  boundaryState: 'known' | 'unknown' | 'incomplete'
  playerCount: number | null
  knownPositionCount: number
  nodes: Node[]
  boundary: Boundary | null
  style: ForVizorStyle
  options: ForVizorOptions
  bounds: { x: number; y: number; width: number; height: number }
  viewBox: string
  transform: ForVizorSourceViewport['transform'] | null
  clipToFrame: boolean
}

// Chromium gfx::SizeF clamps sizes of eight Float32 epsilons or less to zero.
const CHROMIUM_TRIVIAL_SIZE = 2 ** -20
const SVG_LENGTH_LIMIT = 33_554_428

function requireValue(condition: unknown, field: string): asserts condition {
  if (!condition) throw new TypeError(`ForVizor formation invalid ${field}`)
}

function checkObject<T>(value: T, field: string): asserts value is T & object {
  requireValue(value !== null && typeof value === 'object' && !Array.isArray(value), field)
}

function svgNumber(value: number) {
  const rounded = Math.fround(value)
  requireValue(Number.isFinite(rounded) && (value === 0 || rounded !== 0), 'SVG number')
  return rounded
}

function svgLength(value: number) {
  requireValue(Math.abs(value) <= SVG_LENGTH_LIMIT, 'SVG length range')
  return svgNumber(value)
}

function dimension(value: number, field: string, allowZero = false) {
  requireValue(Number.isFinite(value) && (allowZero ? value >= 0 : value > 0), field)
  svgLength(value)
  return value
}

function readFrame(frame: Frame, field: string): Frame {
  requireValue(Array.isArray(frame) && frame.length === 2, field)
  const width = dimension(frame[0], `${field}[0]`)
  const height = dimension(frame[1], `${field}[1]`)
  requireValue(svgLength(width) > CHROMIUM_TRIVIAL_SIZE && svgLength(height) > CHROMIUM_TRIVIAL_SIZE, 'SVG collapsed viewport')
  return [width, height]
}

function readDomain(domain: [number, number], field: string): [number, number] {
  requireValue(Array.isArray(domain) && domain.length === 2, field)
  const [low, high] = domain
  requireValue(Number.isFinite(low) && Number.isFinite(high) && low < high, field)
  return [low, high]
}

function readOptions(options: ForVizorOptions): ForVizorOptions {
  checkObject(options, 'options')
  const frame = readFrame(options.frame, 'options.frame')
  const { padding, yDown } = options
  requireValue(Number.isFinite(padding) && padding >= 0 && padding < Math.min(...frame) / 2, 'options.padding')
  requireValue(typeof yDown === 'boolean', 'options.yDown')
  return {
    frame, padding, yDown,
    xDomain: readDomain(options.xDomain, 'options.xDomain'),
    yDomain: readDomain(options.yDomain, 'options.yDomain'),
  }
}

function readViewport(viewport: ForVizorSourceViewport | null): ForVizorSourceViewport {
  checkObject(viewport, 'sourceViewport')
  const { frame, transform, clipToFrame } = viewport
  requireValue(Array.isArray(transform) && transform.length === 4, 'sourceViewport.transform')
  const [sx, sy, tx, ty] = transform
  requireValue(Number.isFinite(sx) && Number.isFinite(sy) && sx > 0 && sy > 0, 'sourceViewport.transform scale')
  requireValue(Number.isFinite(tx) && Number.isFinite(ty), 'sourceViewport.transform translation')
  svgNumber(sx)
  svgNumber(sy)
  svgLength(tx)
  svgLength(ty)
  requireValue(clipToFrame === true, 'sourceViewport.clipToFrame')
  return { frame: readFrame(frame, 'sourceViewport.frame'), transform: [sx, sy, tx, ty], clipToFrame }
}

function nonblankId(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0
}

function hex(value: string, field: string) {
  requireValue(typeof value === 'string' && /^#[\da-f]{6}$/i.test(value), field)
  return value
}

function readStyle(style: ForVizorStyle): ForVizorStyle {
  checkObject(style, 'style')
  checkObject(style.teamColors, 'style.teamColors')
  const teamColors = Object.fromEntries(Object.entries(style.teamColors).map(([team, color]) => {
    requireValue(nonblankId(team), 'style.teamColors ID')
    return [team, hex(color, 'style.teamColors color')]
  }))
  return {
    nodeRadius: dimension(style.nodeRadius, 'style.nodeRadius'),
    outlineWidth: dimension(style.outlineWidth, 'style.outlineWidth', true),
    nodeFill: hex(style.nodeFill, 'style.nodeFill'),
    outlineFill: hex(style.outlineFill, 'style.outlineFill'),
    outlineStroke: hex(style.outlineStroke, 'style.outlineStroke'),
    teamColors,
    unknownBackground: hex(style.unknownBackground, 'style.unknownBackground'),
  }
}

function checkDomain(value: number | null, domain: [number, number], field: string) {
  requireValue(value === null || (value >= domain[0] && value <= domain[1]), field)
}

function readFormation(
  input: ForVizorFormationRecord | null, field: 'record' | 'display', options: ForVizorOptions | null,
): ForVizorFormationRecord {
  checkObject(input, field)
  const { id, team, players, boundaryPlayerIds } = input
  requireValue(nonblankId(id), `${field}.id`)
  requireValue(team === null || nonblankId(team), `${field}.team`)
  const playerIds = new Set<string>()
  let roster: Player[] | null = null
  if (players !== null || field === 'display') {
    requireValue(Array.isArray(players), `${field}.players`)
    roster = []
    for (const player of players) {
      checkObject(player, `${field}.players entry`)
      const { id: playerId, x, y } = player
      requireValue(nonblankId(playerId) && !playerIds.has(playerId), `${field}.players unique IDs`)
      requireValue(Number.isFinite(x) || (field === 'record' && x === null), `${field}.players x`)
      requireValue(Number.isFinite(y) || (field === 'record' && y === null), `${field}.players y`)
      if (options !== null) {
        checkDomain(x, options.xDomain, `${field}.players outside xDomain`)
        checkDomain(y, options.yDomain, `${field}.players outside yDomain`)
      }
      playerIds.add(playerId)
      roster.push({ id: playerId, x, y })
    }
  }
  let ring: string[] | null = null
  if (boundaryPlayerIds !== null || field === 'display') {
    requireValue(Array.isArray(boundaryPlayerIds), `${field}.boundaryPlayerIds`)
    requireValue(boundaryPlayerIds.length === 0 || boundaryPlayerIds.length >= 3, `${field}.boundaryPlayerIds length`)
    const seen = new Set<string>()
    for (const playerId of boundaryPlayerIds) {
      requireValue(nonblankId(playerId) && !seen.has(playerId), `${field}.boundaryPlayerIds unique IDs`)
      requireValue(roster === null || playerIds.has(playerId), `${field}.boundaryPlayerIds outside players`)
      seen.add(playerId)
    }
    ring = [...seen]
  }
  return { id, team, players: roster, boundaryPlayerIds: ring }
}

function domainSpan([low, high]: [number, number]) {
  const span = high - low
  // Scale endpoints only if the subtraction overflows, preserving subnormal domains.
  return Number.isFinite(span) ? { span, divisor: 1 } : { span: high / 2 - low / 2, divisor: 2 }
}

function rawProjection(options: ForVizorOptions) {
  const { xDomain, yDomain, frame: [width, height], padding, yDown } = options
  const x = domainSpan(xDomain)
  const y = domainSpan(yDomain)
  const innerWidth = width - 2 * padding
  const innerHeight = height - 2 * padding
  const ratio = (x.span / y.span) * (x.divisor / y.divisor)
  const xExtent = Math.min(innerWidth, innerHeight * ratio)
  const yExtent = Math.min(innerHeight, innerWidth / ratio)
  const left = (width - xExtent) / 2
  const top = (height - yExtent) / 2
  return (px: number, py: number): Point => {
    const dx = px / x.divisor - xDomain[0] / x.divisor
    const dy = yDown ? py / y.divisor - yDomain[0] / y.divisor : yDomain[1] / y.divisor - py / y.divisor
    return [left + (dx / x.span) * xExtent, top + (dy / y.span) * yExtent]
  }
}

function checkCircleEdges(center: number, radius: number) {
  const rounded = svgLength(center)
  requireValue(svgLength(rounded - radius) < rounded && svgLength(rounded + radius) > rounded, 'SVG collapsed circle edges')
  return rounded
}

function checkMarks(nodes: Node[], boundary: Boundary | null, style: ForVizorStyle, viewport: ForVizorSourceViewport | null) {
  const radius = svgLength(style.nodeRadius)
  const stroke = svgLength(style.outlineWidth) / 2
  const [sx, sy, tx, ty] = viewport
    ? viewport.transform.map(svgNumber) as ForVizorSourceViewport['transform'] : [1, 1, 0, 0]
  requireValue(2 * radius * Math.min(1, sx, sy) > CHROMIUM_TRIVIAL_SIZE, 'SVG collapsed circle')
  for (const { cx, cy } of nodes) {
    const x = checkCircleEdges(cx, radius)
    const y = checkCircleEdges(cy, radius)
    if (viewport) {
      checkCircleEdges(x * sx + tx, radius * sx)
      checkCircleEdges(y * sy + ty, radius * sy)
    }
  }
  for (const [cx, cy] of boundary?.points ?? []) {
    const x = svgLength(cx)
    const y = svgLength(cy)
    svgLength(x - stroke)
    svgLength(x + stroke)
    svgLength(y - stroke)
    svgLength(y + stroke)
    if (viewport) {
      svgLength((x - stroke) * sx + tx)
      svgLength((x + stroke) * sx + tx)
      svgLength((y - stroke) * sy + ty)
      svgLength((y + stroke) * sy + ty)
    }
  }
}

function boundaryGeometry(
  ids: string[] | null, positions: Map<string, Point>, playersKnown: boolean,
): Pick<ForVizorFormationGeometry, 'boundaryState' | 'boundary'> {
  if (ids?.length === 0) return { boundaryState: 'known', boundary: null }
  if (!playersKnown || ids === null) return { boundaryState: 'unknown', boundary: null }
  const points: Point[] = []
  for (const id of ids) {
    const point = positions.get(id)
    if (!point) return { boundaryState: 'incomplete', boundary: null }
    points.push(point)
  }
  return { boundaryState: 'known', boundary: { playerIds: ids, points } }
}

function createGeometry(
  inputKind: ForVizorFormationData['inputKind'], formation: ForVizorFormationRecord | null,
  options: ForVizorOptions, style: ForVizorStyle, viewport: ForVizorSourceViewport | null,
): ForVizorFormationGeometry {
  const [width, height] = viewport?.frame ?? options.frame
  const bounds = { x: 0, y: 0, width, height }
  const team = formation?.team ?? null
  const teamKnown = team !== null && Object.hasOwn(style.teamColors, team)
  const background = teamKnown ? style.teamColors[team] : style.unknownBackground
  const players = formation?.players ?? null
  const playersState = players === null ? 'unknown' : 'known'
  const playerCount = players?.length ?? null
  const project = viewport ? (x: number, y: number): Point => [x, y] : rawProjection(options)
  const nodes: Node[] = []
  const positions = new Map<string, Point>()
  for (const { id, x, y } of players ?? []) {
    if (x === null || y === null) continue
    const point = project(x, y)
    positions.set(id, point)
    nodes.push({ id, cx: point[0], cy: point[1] })
  }
  const { boundary, boundaryState } = boundaryGeometry(formation?.boundaryPlayerIds ?? null, positions, players !== null)
  const knownPositionCount = nodes.length
  let state: ForVizorFormationGeometry['state'] = 'unknown'
  if (players !== null) {
    state = teamKnown && boundaryState === 'known' && knownPositionCount === playerCount ? 'known' : 'partial'
  }
  checkMarks(nodes, boundary, style, viewport)
  return {
    inputKind, state, recordId: formation?.id ?? null, team, teamKnown, background,
    playersState, boundaryState, playerCount, knownPositionCount, nodes, boundary,
    style, options, bounds, viewBox: `0 0 ${width} ${height}`,
    transform: viewport?.transform ?? null, clipToFrame: viewport !== null,
  }
}

export function forvizorFormationGeometry(data: ForVizorFormationData): ForVizorFormationGeometry {
  checkObject(data, 'data')
  const { inputKind } = data
  requireValue(inputKind === 'record' || inputKind === 'display-proxy', 'inputKind')
  const options = readOptions(data.options)
  const style = readStyle(data.style)
  if (inputKind === 'display-proxy') {
    requireValue(data.record === null, 'display-proxy.record')
    const display = readFormation(data.display, 'display', null)
    return createGeometry(inputKind, display, options, style, readViewport(data.sourceViewport))
  }
  requireValue(data.display === null, 'record.display')
  requireValue(data.sourceViewport === null, 'record.sourceViewport')
  const record = data.record === null ? null : readFormation(data.record, 'record', options)
  return createGeometry(inputKind, record, options, style, null)
}

export function forvizorFormationWithRecord(
  template: ForVizorFormationData, record: ForVizorFormationRecord | null, options?: ForVizorOptions,
): ForVizorFormationData {
  checkObject(template, 'template')
  const cleanOptions = readOptions(options === undefined ? template.options : options)
  const cleanStyle = readStyle(template.style)
  const cleanRecord = record === null ? null : readFormation(record, 'record', cleanOptions)
  createGeometry('record', cleanRecord, cleanOptions, cleanStyle, null)
  return {
    inputKind: 'record', record: cleanRecord, display: null, options: cleanOptions, style: cleanStyle, sourceViewport: null,
  }
}
