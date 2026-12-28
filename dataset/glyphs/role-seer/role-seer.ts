import { annularPath, polar } from '../_shared/smartadp.ts'

export type RoleSeerVariant = 'bars' | 'incoming' | 'rings'
type Point = readonly [number, number]
type Paint = string
const roles = [
  'role-fill', 'moved-center', 'metric-sector', 'histogram', 'transition-arrow',
  'metric-band', 'radar-guide', 'radar-axis', 'incoming-radar', 'source-radar',
  'target-radar', 'radar-node', 'ring-track', 'transition-ring', 'source-context',
] as const
type Role = typeof roles[number]
interface Ink { role: Role; fill: Paint; stroke?: Paint; width?: number; opacity?: number; fillOpacity?: number }
export type RoleSeerMark = Ink & (
  | { kind: 'circle'; center: Point; radius: number }
  | { kind: 'annulus'; center: Point; inner: number; outer: number; start: number; sweep: number }
  | { kind: 'polygon'; points: readonly Point[] }
  | { kind: 'segment'; from: Point; to: Point }
  | { kind: 'rect'; corner: Point; size: Point }
)

export interface RoleSeerDisplay {
  variant: RoleSeerVariant
  frame: Point
  marks: readonly RoleSeerMark[]
}

export interface RoleSeerMetric {
  id: string
  value: number
  domain: Point
  color?: Paint
  bins?: readonly number[]
}
interface RoleRecord {
  id: string
  roleColor: Paint
  playerCount: number
  metrics: readonly RoleSeerMetric[]
}
interface Scales { playerMax: number; binMax?: number; incomingMax?: number }
interface NewInput {
  inputKind: 'record'
  scales: Scales
  frame?: Point
}

type ParticipantTransition = { roleId: string; players: number }
type BarsRecord = RoleRecord & {
  movedPlayers: number | null
  arrows: readonly { roleId: string; bearingDegrees: number; direction: 'incoming' | 'outgoing' }[]
}
type IncomingRecord = RoleRecord & { incoming: readonly ParticipantTransition[] }
type RingsRecord = RoleRecord & {
  outgoing: readonly (ParticipantTransition & { color: Paint })[]
  comparison?: { color: Paint; metrics: readonly { id: string; value: number }[] } | null
}

export type RoleSeerData =
  | { inputKind: 'display-proxy'; record: null; display: RoleSeerDisplay }
  | (NewInput & { variant: 'bars'; record: BarsRecord })
  | (NewInput & { variant: 'incoming'; record: IncomingRecord })
  | (NewInput & { variant: 'rings'; record: RingsRecord })

const neutralMetricColors = ['#e45857', '#4f94bc', '#66a86a', '#ab72ae', '#eb963e', '#dcbe55', '#c87558', '#cd79a0']
const fullCircle = 360

function require(valid: unknown, label: string): asserts valid {
  if (!valid) throw Error(`无效的 RoleSeer ${label}`)
}
const safe = (v: number, min: number, max: number) => Number.isFinite(v) && v >= min && v <= max
const paint = (v: string) => typeof v === 'string' && /^(none|#[0-9a-fA-F]{6})$/.test(v)
const id = (v: string) => typeof v === 'string' && v.trim().length > 0
const count = (v: number, max: number) => Number.isSafeInteger(v) && safe(v, 0, max)
const positive = (v: number, max = 8192) => safe(v, 0, max) && v > 0
const point = (v: Point) => Array.isArray(v) && v.length === 2 && v.every(n => safe(n, -8192, 8192))
const frames = (v: Point) => point(v) && v.every(n => positive(n, 4096))

function copyPoint(v: Point): Point {
  require(point(v), 'point')
  return [v[0], v[1]]
}

function sourceMark(m: RoleSeerMark): RoleSeerMark {
  require(roles.includes(m.role), 'role')
  require(paint(m.fill) && (m.stroke === undefined || paint(m.stroke)), 'paint')
  require(m.width === undefined || positive(m.width), 'stroke width')
  require(m.opacity === undefined || safe(m.opacity, 0, 1), 'opacity')
  require(m.fillOpacity === undefined || safe(m.fillOpacity, 0, 1), 'fill opacity')
  const ink = { role: m.role, fill: m.fill, stroke: m.stroke, width: m.width,
    opacity: m.opacity, fillOpacity: m.fillOpacity }
  switch (m.kind) {
    case 'circle':
      require(positive(m.radius), 'radius')
      return { ...ink, kind: m.kind, center: copyPoint(m.center), radius: m.radius }
    case 'annulus':
      require(positive(m.outer) && positive(m.inner) && m.inner < m.outer, 'ring radii')
      require(safe(m.start, -720, 720) && positive(m.sweep, 360), 'ring angles')
      return { ...ink, kind: m.kind, center: copyPoint(m.center), inner: m.inner, outer: m.outer,
        start: m.start, sweep: m.sweep }
    case 'polygon':
      require(Array.isArray(m.points) && m.points.length >= 3 && m.points.length <= 64, 'polygon')
      return { ...ink, kind: m.kind, points: m.points.map(copyPoint) }
    case 'segment':
      require(m.stroke && m.width, 'segment stroke')
      return { ...ink, kind: m.kind, from: copyPoint(m.from), to: copyPoint(m.to) }
    case 'rect':
      require(point(m.size) && m.size.every(v => positive(v)), 'rectangle')
      return { ...ink, kind: m.kind, corner: copyPoint(m.corner), size: copyPoint(m.size) }
    default:
      throw Error('无效的 RoleSeer mark')
  }
}

const at = (c: Point, r: number, a: number): Point => {
  const p = polar(c[0], c[1], r, a)
  return [p.x, p.y]
}
const angle = (i: number, n: number) => -90 + i * fullCircle / n
const circle = (role: Role, center: Point, radius: number, fill: Paint, opacity?: number): RoleSeerMark =>
  ({ role, kind: 'circle', center, radius, fill, opacity })
const ring = (role: Role, center: Point, inner: number, outer: number, start: number, sweep: number,
  fill: Paint): RoleSeerMark => ({ role, kind: 'annulus', center, inner, outer, start, sweep, fill })
const segment = (role: Role, from: Point, to: Point, stroke: Paint, width: number): RoleSeerMark =>
  ({ role, kind: 'segment', from, to, stroke, width, fill: 'none' })
const polygon = (role: Role, points: readonly Point[], fill: Paint, stroke?: Paint, width?: number,
  opacity?: number): RoleSeerMark => ({ role, kind: 'polygon', points, fill, stroke, width, opacity })

function shade(color: Paint, value: number) {
  const channels = [1, 3, 5].map(i => parseInt(color.slice(i, i + 2), 16))
  return '#' + channels.map(channel => Math.round(255 - (255 - channel) * value).toString(16).padStart(2, '0')).join('')
}

function fraction(value: number, domain: Point, label: string) {
  const [lo, hi] = domain
  require(Number.isFinite(lo) && Number.isFinite(hi - lo) && hi > lo && safe(value, lo, hi), label)
  return (value - lo) / (hi - lo)
}

function validateMetrics(record: RoleRecord, scales: Scales) {
  require(id(record.id) && paint(record.roleColor) && record.roleColor !== 'none', 'record')
  require(count(scales.playerMax, Number.MAX_SAFE_INTEGER) && scales.playerMax > 0 &&
    count(record.playerCount, scales.playerMax), 'player count')
  require(record.metrics.length >= 3 && record.metrics.length <= 32 &&
    new Set(record.metrics.map(m => m.id)).size === record.metrics.length &&
    record.metrics.every(m => id(m.id) && (m.color === undefined || (paint(m.color) && m.color !== 'none'))), 'metric IDs or color')
  return record.metrics.map(m => fraction(m.value, m.domain, 'metric domain'))
}

function bars(marks: RoleSeerMark[], record: BarsRecord, scales: Scales, c: Point, r: number) {
  const max = scales.binMax
  require(typeof max === 'number' && count(max, Number.MAX_SAFE_INTEGER) && max > 0, 'histogram scale')
  require(record.movedPlayers === null || count(record.movedPlayers, record.playerCount), 'moved players')
  const step = fullCircle / record.metrics.length
  record.metrics.forEach((metric, i) => {
    const bins = metric.bins
    require(bins && bins.length <= 32 && bins.every(v => count(v, max)), 'histogram')
    const start = angle(i, record.metrics.length)
    const token = metric.color ?? neutralMetricColors[i % neutralMetricColors.length]
    marks.push(ring('metric-sector', c, r * .94, r, start + 1, step - 2, token))
    const binWidth = (step - 3) / bins.length
    bins.forEach((n, j) => {
      if (n > 0)
        marks.push(ring('histogram', c, r * 1.03, r * (1.03 + .67 * n / max),
          start + 1.5 + j * binWidth, binWidth * .83, token))
    })
  })
  if (record.movedPlayers)
    marks.push(circle('moved-center', c, r * .62 * Math.sqrt(record.movedPlayers / record.playerCount), '#f5a3a3'))
  require(record.arrows.length <= 32 && new Set(record.arrows.map(a => a.roleId)).size === record.arrows.length, 'arrow IDs')
  for (const arrow of record.arrows) {
    require(id(arrow.roleId) && safe(arrow.bearingDegrees, 0, 360) &&
      (arrow.direction === 'incoming' || arrow.direction === 'outgoing'), 'transition arrow')
    const a = arrow.bearingDegrees - 90
    const incoming = arrow.direction === 'incoming'
    const from = at(c, r * (incoming ? 1.69 : .12), a)
    const to = at(c, r * (incoming ? .12 : 1.69), a)
    const b = a + (incoming ? 0 : 180)
    marks.push(segment('transition-arrow', from, to, '#aaa7a7', r * .054),
      polygon('transition-arrow', [to, at(to, r * .17, b - 24), at(to, r * .17, b + 24)], '#aaa7a7'))
  }
}

function radarGuides(marks: RoleSeerMark[], c: Point, r: number, n: number, interior: Paint) {
  marks.push(circle('role-fill', c, r, interior))
  for (const fraction of [1, 2 / 3, 1 / 3]) {
    const outer = r * fraction
    marks.push(ring('radar-guide', c, outer - r * .08, outer, 0, 360, '#858585'))
  }
  for (let i = 0; i < n; i += 1)
    marks.push(segment('radar-axis', c, at(c, r, angle(i, n)), '#ffffff', r * .026))
}

function radar(marks: RoleSeerMark[], role: 'incoming-radar' | 'source-radar' | 'target-radar',
  c: Point, r: number, fractions: readonly number[], color: Paint) {
  const points = fractions.map((v, i) => at(c, r * v, angle(i, fractions.length)))
  marks.push(polygon(role, points, color, color, r * .037, .65))
  for (const p of points) marks.push(circle('radar-node', p, r * .028, color))
}

function transferIds(items: readonly ParticipantTransition[], maximum: number) {
  require(new Set(items.map(x => x.roleId)).size === items.length &&
    items.every(x => id(x.roleId) && count(x.players, maximum)), 'transfer count or IDs')
}

function incoming(marks: RoleSeerMark[], record: IncomingRecord, scales: Scales, c: Point, r: number, fractions: number[]) {
  const max = scales.incomingMax
  require(typeof max === 'number' && count(max, Number.MAX_SAFE_INTEGER) && max > 0, 'incoming scale')
  require(record.incoming.length >= 3 && record.incoming.length <= 32, 'incoming axes')
  transferIds(record.incoming, max)
  record.metrics.forEach((m, i) => {
    const step = fullCircle / record.metrics.length
    marks.push(ring('metric-band', c, r * 1.1, r * 1.45, angle(i, record.metrics.length) - step / 2 + 2,
      step - 4, shade(m.color ?? record.roleColor, fractions[i])))
  })
  radarGuides(marks, c, r, record.incoming.length, '#ededed')
  radar(marks, 'incoming-radar', c, r, record.incoming.map(x => x.players / max), '#72b979')
}

function rings(marks: RoleSeerMark[], record: RingsRecord, c: Point, r: number, fractions: number[]) {
  const comparison = record.comparison
  require(record.outgoing.length <= 8 && record.outgoing.every(x => paint(x.color) && x.color !== 'none'), 'outgoing rings')
  transferIds(record.outgoing, record.playerCount)
  radarGuides(marks, c, r, record.metrics.length, shade(record.roleColor, .34))
  radar(marks, 'source-radar', c, r, fractions, '#75b67b')
  if (comparison) {
    require(paint(comparison.color) && comparison.color !== 'none', 'comparison color')
    const points = new Map(comparison.metrics.map(m => [m.id, m.value]))
    require(points.size === record.metrics.length && comparison.metrics.length === points.size, 'comparison metric IDs')
    radar(marks, 'target-radar', c, r, record.metrics.map(m => {
      const value = points.get(m.id)
      require(value !== undefined, 'comparison metric ID')
      return fraction(value, m.domain, 'comparison domain')
    }), comparison.color)
    return
  }
  const stride = .68 / Math.max(1, record.outgoing.length)
  record.outgoing.forEach((target, i) => {
    const inner = r * (1.09 + i * stride)
    marks.push(ring('ring-track', c, inner, inner + r * stride * .43, 0, 360, '#e6e6e6'))
    if (target.players > 0)
      marks.push(ring('transition-ring', c, inner, inner + r * stride * .43, -90,
        fullCircle * target.players / record.playerCount, target.color))
  })
}

export function roleSeerGeometry(input: RoleSeerData): RoleSeerDisplay {
  if (input.inputKind === 'display-proxy') {
    require(input.record === null, 'display-proxy record')
    const { display } = input
    require(['bars', 'incoming', 'rings'].includes(display.variant), 'variant')
    require(frames(display.frame), 'frame')
    require(Array.isArray(display.marks) && display.marks.length <= 900, 'display marks')
    return { variant: display.variant, frame: copyPoint(display.frame), marks: display.marks.map(sourceMark) }
  }
  require(input.inputKind === 'record' && ['bars', 'incoming', 'rings'].includes(input.variant), 'record variant')
  const { record, scales, variant } = input
  const frame = input.frame ?? [220, 220]
  require(frames(frame), 'frame')
  const fractions = validateMetrics(record, scales)
  const c = [frame[0] / 2, frame[1] / 2] as const
  const r = Math.min(...frame) * .277 * Math.sqrt(record.playerCount / scales.playerMax)
  const marks: RoleSeerMark[] = []
  if (r > 0) {
    if (variant === 'bars') {
      marks.push(circle('role-fill', c, r * .70, shade(record.roleColor, .32)))
      bars(marks, input.record, scales, c, r)
    } else if (variant === 'incoming') {
      incoming(marks, input.record, scales, c, r, fractions)
    } else {
      rings(marks, input.record, c, r, fractions)
    }
  }
  return { variant, frame: copyPoint(frame), marks }
}

export function roleSeerRingPath(mark: Extract<RoleSeerMark, {kind: 'annulus'}>) {
  const { center: [x, y], outer, inner, start, sweep } = mark
  if (sweep === 360)
    return annularPath(x, y, outer, inner, start, start + 180) +
      ' ' + annularPath(x, y, outer, inner, start + 180, start + 360)
  return annularPath(x, y, outer, inner, start, start + sweep)
}
