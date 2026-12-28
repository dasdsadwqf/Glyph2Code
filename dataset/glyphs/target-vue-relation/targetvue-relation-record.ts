import { relationCurve } from './targetvue-relation.ts'
import { targetVueAnomalyFill } from '../_shared/targetvue.ts'

type Pair = readonly [number, number]
type Point = [number, number]
type Transform = readonly [sx: number, sy: number, tx: number, ty: number]

interface Edge {
  source: string
  target: string
}

export interface TargetVueRelationRecord {
  id: string
  focusId: string | null
  nodes: readonly { id: string; followers: number | null; anomalyScore: number | null }[] | null
  edges: readonly Edge[] | null
}

export interface TargetVueRelationOptions {
  followerDomain: Pair
  radiusRange: Pair
  sizeEncoding: 'radius' | 'area'
  anomalyDomain: Pair
}

export interface TargetVueRelationLayout {
  positions: readonly { id: string; center: Pair }[]
  bends: readonly (Edge & { bend: Pair })[]
}

export interface TargetVueRelationStyle {
  background: string
  outlineColor: string
  outlineWidth: number
  outlineOpacity: number
  unknownColor: string
  edgeColor: string
  edgeWidth: number
  padding: number
}

export interface TargetVueRelationSourceViewport {
  frame: Pair
  transform: Transform
  clipToFrame: true
}

export interface TargetVueRelationRawData {
  inputKind: 'record'
  record: TargetVueRelationRecord | null
  options: TargetVueRelationOptions
  layout: TargetVueRelationLayout
  style: TargetVueRelationStyle
  display: null
  sourceViewport: null
}

export interface TargetVueRelationDisplayData {
  inputKind: 'display-proxy'
  record: null
  options: null
  layout: null
  style: TargetVueRelationStyle
  display: {
    frame: Pair
    focusId: string | null
    nodes: readonly { id: string; center: Pair; radius: number; anomalyTone: number; outline: number }[]
    edges: null
  }
  sourceViewport?: TargetVueRelationSourceViewport | null
}

export type TargetVueRelationRecordData = TargetVueRelationRawData | TargetVueRelationDisplayData

type CollectionState = 'known' | 'empty' | 'unknown'
type Circle = { id: string; center: Pair; radius: number; fill: string; outline: number }
type Route = Edge & { path: string }
type Box = { x: number; y: number; width: number; height: number }

export interface TargetVueRelationGeometry {
  inputKind: TargetVueRelationRecordData['inputKind']
  state: 'ready' | 'unknown-record'
  recordId: string | null
  focusId: string | null
  nodesState: CollectionState | 'display-proxy'
  edgesState: CollectionState
  nodeCount: number | null
  edgeCount: number | null
  unknownFollowerCount: number | null
  unknownAnomalyCount: number | null
  circles: readonly Circle[]
  routes: readonly Route[]
  bounds: Box
  viewBox: string
  transform: Transform | null
  clipToFrame: boolean
  style: TargetVueRelationStyle
}

function invalid(field: string): never {
  throw new Error(`TargetVue relation invalid ${field}`)
}

function object(value: unknown, field: string) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) invalid(field)
}

function finite(value: number, field: string, min = -Infinity, max = Infinity) {
  if (!Number.isFinite(value) || value < min || value > max) invalid(field)
  return value
}

function id(value: string, field: string) {
  if (typeof value !== 'string' || !value.trim()) invalid(field)
  return value
}

function pair(value: Pair, field: string): Point {
  if (!Array.isArray(value) || value.length !== 2) invalid(field)
  return [finite(value[0], field), finite(value[1], field)]
}

function domain(value: Pair, field: string, min: number): Pair {
  const range = pair(value, field)
  if (range[0] < min || range[0] >= range[1]) invalid(field)
  return range
}

function color(value: string, field: string) {
  if (typeof value !== 'string' || !/^#[\da-f]{6}$/i.test(value)) invalid(field)
  return value
}

function svgNumber(value: number) {
  const rounded = Math.fround(value)
  if (!Number.isFinite(rounded) || (value !== 0 && rounded === 0)) invalid('SVG number')
  return rounded
}

function svgLength(value: number) {
  svgNumber(value)
  // Chromium Edge clamps SVGLength attributes even when Float32 accepts them.
  if (Math.abs(value) > 33_554_428) invalid('SVG length range')
  return value
}

function checkSpan(start: number, end: number) {
  if (svgNumber(start) >= svgNumber(end)) invalid('SVG collapsed span')
}

function frame(value: Pair, field: string): Point {
  const result = pair(value, field)
  if (result[0] <= 0 || result[1] <= 0) invalid(field)
  result.forEach(svgLength)
  return result
}

function readStyle(style: TargetVueRelationStyle): TargetVueRelationStyle {
  object(style, 'style')
  if (finite(style.edgeWidth, 'edgeWidth') <= 0) invalid('edgeWidth')
  return {
    background: color(style.background, 'background'),
    outlineColor: color(style.outlineColor, 'outlineColor'),
    outlineWidth: svgLength(finite(style.outlineWidth, 'outlineWidth', 0)),
    outlineOpacity: finite(style.outlineOpacity, 'outlineOpacity', 0, 1),
    unknownColor: color(style.unknownColor, 'unknownColor'),
    edgeColor: color(style.edgeColor, 'edgeColor'),
    edgeWidth: svgLength(style.edgeWidth),
    padding: finite(style.padding, 'padding', 0),
  }
}

function readOptions(options: TargetVueRelationOptions): TargetVueRelationOptions {
  object(options, 'options')
  const { sizeEncoding } = options
  if (sizeEncoding !== 'radius' && sizeEncoding !== 'area') invalid('sizeEncoding')
  return {
    followerDomain: domain(options.followerDomain, 'followerDomain', 0),
    radiusRange: domain(options.radiusRange, 'radiusRange', 0),
    anomalyDomain: domain(options.anomalyDomain, 'anomalyDomain', -Infinity),
    sizeEncoding,
  }
}

function readEdge(edge: Edge, field: string): Edge {
  object(edge, field)
  return { source: id(edge.source, `${field} source`), target: id(edge.target, `${field} target`) }
}

const edgeKey = ({ source, target }: Edge) => JSON.stringify([source, target])

function readRecord(record: TargetVueRelationRecord | null): TargetVueRelationRecord | null {
  if (record === null) return null
  object(record, 'record')
  const recordId = id(record.id, 'record id')
  const focusId = record.focusId === null ? null : id(record.focusId, 'focusId')
  if (record.nodes !== null && !Array.isArray(record.nodes)) invalid('record nodes')
  if (record.edges !== null && !Array.isArray(record.edges)) invalid('record edges')
  const nodeIds = new Set<string>()
  const nodes = record.nodes === null ? null : Array.from(record.nodes, node => {
    object(node, 'record node')
    const nodeId = id(node.id, 'node id')
    if (nodeIds.has(nodeId)) invalid('duplicate node id')
    nodeIds.add(nodeId)
    return {
      id: nodeId,
      followers: node.followers === null ? null : finite(node.followers, 'followers', 0),
      anomalyScore: node.anomalyScore === null ? null : finite(node.anomalyScore, 'anomalyScore'),
    }
  })
  if (focusId !== null && nodes !== null && !nodeIds.has(focusId)) invalid('focusId node')
  const edgeKeys = new Set<string>()
  const edges = record.edges === null ? null : Array.from(record.edges, input => {
    const edge = readEdge(input, 'record edge')
    if (edge.source === edge.target) invalid('self-edge requires an explicit loop encoding')
    if (!nodeIds.has(edge.source) || !nodeIds.has(edge.target)) invalid('edge endpoint')
    const key = edgeKey(edge)
    if (edgeKeys.has(key)) invalid('duplicate edge')
    edgeKeys.add(key)
    return edge
  })
  return { id: recordId, focusId, nodes, edges }
}

function readLayout(layout: TargetVueRelationLayout, record: TargetVueRelationRecord | null): TargetVueRelationLayout {
  object(layout, 'layout')
  if (!Array.isArray(layout.positions)) invalid('layout positions')
  if (!Array.isArray(layout.bends)) invalid('layout bends')
  const nodeIds = new Set(record?.nodes?.map(node => node.id))
  const edgeKeys = new Set(record?.edges?.map(edgeKey))
  const positionIds = new Set<string>()
  const bendKeys = new Set<string>()
  const positions = Array.from(layout.positions, position => {
    object(position, 'layout position')
    const nodeId = id(position.id, 'position id')
    if (!nodeIds.has(nodeId)) invalid('position node')
    if (positionIds.has(nodeId)) invalid('duplicate position')
    positionIds.add(nodeId)
    return { id: nodeId, center: pair(position.center, 'position center') }
  })
  if (positionIds.size !== nodeIds.size) invalid('missing position')
  const bends = Array.from(layout.bends, input => {
    const edge = readEdge(input, 'layout bend')
    const key = edgeKey(edge)
    if (!edgeKeys.has(key)) invalid('bend edge')
    if (bendKeys.has(key)) invalid('duplicate bend')
    bendKeys.add(key)
    return { ...edge, bend: pair(input.bend, 'bend offsets') }
  })
  if (bendKeys.size !== edgeKeys.size) invalid('missing bend')
  return { positions, bends }
}

function readViewport(viewport: TargetVueRelationSourceViewport) {
  object(viewport, 'sourceViewport')
  const { transform } = viewport
  if (viewport.clipToFrame !== true) invalid('sourceViewport clipToFrame')
  if (!Array.isArray(transform) || transform.length !== 4) invalid('sourceViewport transform')
  const components = Array.from(transform, number => finite(number, 'sourceViewport transform'))
  components.forEach(svgNumber)
  const [sx, sy, tx, ty] = components
  if (sx <= 0 || sy <= 0) invalid('sourceViewport scale')
  return { frame: frame(viewport.frame, 'sourceViewport frame'), transform: [sx, sy, tx, ty] as Transform }
}

function unit(value: number, [min, max]: Pair) {
  if (value <= min) return 0
  if (value >= max) return 1
  const span = max - min
  return Number.isFinite(span) ? (value - min) / span : (value / 2 - min / 2) / (max / 2 - min / 2)
}

function nodeRadius(followers: number, options: TargetVueRelationOptions) {
  const [low, high] = options.followerDomain
  const [min, max] = options.radiusRange
  if (followers <= low) return min
  if (followers >= high) return max
  const delta = followers - low
  const span = high - low
  if (options.sizeEncoding === 'radius') {
    const t = delta / span
    // Preserve a finite radius when the normalized fraction is subnormal.
    const difference = max - min
    const step = span >= 1 && t < 2 ** -1022 ? (difference / span) * delta : difference * t
    return min + step
  }
  // Apply square-root weights before division or squaring can underflow.
  const rootSpan = Math.sqrt(span)
  return Math.hypot(min * (Math.sqrt(high - followers) / rootSpan), max * (Math.sqrt(delta) / rootSpan))
}

function checkedCircleExtent(circle: Circle, style: TargetVueRelationStyle, transform: Transform = [1, 1, 0, 0]) {
  circle.center.forEach(svgLength)
  svgLength(circle.radius)
  const [x, y] = circle.center
  const [sx, sy, tx, ty] = transform
  const stroke = circle.outline > 0 && circle.radius > 0 ? style.outlineWidth / 2 : 0
  const extent = circle.radius + stroke
  if (circle.radius > 0) {
    checkSpan((x - circle.radius) * sx + tx, (x + circle.radius) * sx + tx)
    checkSpan((y - circle.radius) * sy + ty, (y + circle.radius) * sy + ty)
  }
  svgNumber((x - extent) * sx + tx)
  svgNumber((x + extent) * sx + tx)
  svgNumber((y - extent) * sy + ty)
  svgNumber((y + extent) * sy + ty)
  return extent
}

function sourceGeometry(data: TargetVueRelationDisplayData, style: TargetVueRelationStyle): TargetVueRelationGeometry {
  if (data.record !== null || data.options !== null || data.layout !== null) invalid('display-proxy record, options or layout')
  const { display } = data
  object(display, 'display-proxy')
  const localFrame = frame(display.frame, 'display frame')
  if (!Array.isArray(display.nodes)) invalid('display nodes')
  if (display.edges !== null) invalid('display edges must be unknown')
  const viewport = data.sourceViewport == null ? null : readViewport(data.sourceViewport)
  const focusId = display.focusId === null ? null : id(display.focusId, 'display focusId')
  const nodeIds = new Set<string>()
  const circles = Array.from(display.nodes, node => {
    object(node, 'display node')
    const nodeId = id(node.id, 'display node id')
    if (nodeIds.has(nodeId)) invalid('duplicate display node id')
    nodeIds.add(nodeId)
    const circle: Circle = {
      id: nodeId, center: pair(node.center, 'display center'), radius: finite(node.radius, 'display radius', 0),
      fill: targetVueAnomalyFill(finite(node.anomalyTone, 'display anomalyTone', 0, 1)),
      outline: finite(node.outline, 'display outline', 0, 1),
    }
    checkedCircleExtent(circle, style, viewport?.transform)
    return circle
  })
  if (focusId !== null && !nodeIds.has(focusId)) invalid('display focusId node')
  const [width, height] = viewport?.frame ?? localFrame
  return {
    inputKind: 'display-proxy', state: 'ready', recordId: null, focusId, nodesState: 'display-proxy',
    edgesState: 'unknown', nodeCount: circles.length, edgeCount: null, unknownFollowerCount: null,
    unknownAnomalyCount: null, circles, routes: [], bounds: { x: 0, y: 0, width, height },
    viewBox: `0 0 ${width} ${height}`, transform: viewport?.transform ?? null, clipToFrame: Boolean(viewport), style,
  }
}

function curvePoints(path: string): Point[] {
  // Parse the existing curve's four coordinate pairs so the viewport uses the same controls as the path.
  const coordinates = path.slice(1).split(/[C,\s]+/).map(Number)
  return Array.from({ length: 4 }, (_, i) => [coordinates[i * 2], coordinates[i * 2 + 1]])
}

function includeRoute(
  path: string, width: number, include: (x: number, y: number, extent: number) => void,
) {
  const points = curvePoints(path)
  const [start, , , end] = points
  const [ex, ey] = end
  if (svgNumber(start[0]) === svgNumber(ex) && svgNumber(start[1]) === svgNumber(ey)) invalid('SVG collapsed route')
  for (const [x, y] of points) {
    svgNumber(x)
    svgNumber(y)
    include(x, y, width / 2)
  }
  // The 4-by-4 stroke-width marker is anchored at the midpoint of its right edge.
  include(ex, ey, Math.hypot(4, 2) * width)
}

function collectionState(count: number | null): CollectionState {
  return count === null ? 'unknown' : count === 0 ? 'empty' : 'known'
}

function recordGeometry(data: TargetVueRelationRawData, style: TargetVueRelationStyle): TargetVueRelationGeometry {
  if (data.display !== null) invalid('raw display')
  if (data.sourceViewport !== null) invalid('raw sourceViewport')
  const record = readRecord(data.record)
  const options = readOptions(data.options)
  const layout = readLayout(data.layout, record)
  const positions = new Map(layout.positions.map(position => [position.id, position.center as Point]))
  const bends = new Map(layout.bends.map(bend => [edgeKey(bend), bend.bend as Point]))
  const circles: Circle[] = []
  const routes: Route[] = []
  let unknownFollowerCount = 0
  let unknownAnomalyCount = 0
  let left = Infinity
  let right = -Infinity
  let top = Infinity
  let bottom = -Infinity
  const include = (x: number, y: number, extent: number) => {
    left = Math.min(left, x - extent)
    right = Math.max(right, x + extent)
    top = Math.min(top, y - extent)
    bottom = Math.max(bottom, y + extent)
  }
  for (const node of record?.nodes ?? []) {
    if (node.anomalyScore === null) unknownAnomalyCount++
    if (node.followers === null) {
      unknownFollowerCount++
      continue
    }
    const circle: Circle = {
      id: node.id, center: positions.get(node.id)!, radius: nodeRadius(node.followers, options),
      fill: node.anomalyScore === null ? style.unknownColor : targetVueAnomalyFill(unit(node.anomalyScore, options.anomalyDomain)),
      outline: style.outlineOpacity,
    }
    include(...circle.center, checkedCircleExtent(circle, style))
    circles.push(circle)
  }
  for (const edge of record?.edges ?? []) {
    const path = relationCurve(positions.get(edge.source)!, positions.get(edge.target)!, bends.get(edgeKey(edge))!)
    if (!path) continue
    includeRoute(path, style.edgeWidth, include)
    routes.push({ ...edge, path })
  }
  if (left === Infinity) left = right = top = bottom = 0
  const padX = left === right ? Math.max(.5, style.padding) : style.padding
  const padY = top === bottom ? Math.max(.5, style.padding) : style.padding
  const x = svgLength(left - padX)
  const y = svgLength(top - padY)
  const width = svgLength(right + padX - x)
  const height = svgLength(bottom + padY - y)
  checkSpan(x, x + width)
  checkSpan(y, y + height)
  const nodeCount = record?.nodes?.length ?? null
  const edgeCount = record?.edges?.length ?? null
  return {
    inputKind: 'record', state: record === null ? 'unknown-record' : 'ready',
    recordId: record?.id ?? null, focusId: record?.focusId ?? null,
    nodesState: collectionState(nodeCount), edgesState: collectionState(edgeCount), nodeCount, edgeCount,
    unknownFollowerCount: nodeCount === null ? null : unknownFollowerCount,
    unknownAnomalyCount: nodeCount === null ? null : unknownAnomalyCount,
    circles, routes, bounds: { x, y, width, height },
    viewBox: [x, y, width, height].join(' '), transform: null, clipToFrame: false, style,
  }
}

export function targetVueRelationGeometry(data: TargetVueRelationRecordData): TargetVueRelationGeometry {
  object(data, 'data')
  const style = readStyle(data.style)
  if (data.inputKind === 'record') return recordGeometry(data, style)
  if (data.inputKind === 'display-proxy') return sourceGeometry(data, style)
  return invalid('inputKind')
}

export function targetVueRelationWithRecord(
  template: TargetVueRelationRecordData,
  record: TargetVueRelationRecord | null,
  options: TargetVueRelationOptions,
  layout: TargetVueRelationLayout,
): TargetVueRelationRawData {
  object(template, 'replacement template')
  const replacement = readRecord(record)
  const result: TargetVueRelationRawData = {
    inputKind: 'record', record: replacement, options: readOptions(options), layout: readLayout(layout, replacement),
    display: null, sourceViewport: null, style: readStyle(template.style),
  }
  targetVueRelationGeometry(result)
  return result
}
