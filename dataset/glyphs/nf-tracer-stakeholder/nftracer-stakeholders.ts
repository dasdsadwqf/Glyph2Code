import { annularPath, polar } from '../_shared/smartadp.ts'

export const nftracerStakeholders = ['holder', 'buyer', 'seller'] as const
type Stakeholder = typeof nftracerStakeholders[number]
type ByStakeholder<T> = Readonly<Record<Stakeholder, T>>
type Pair = readonly [number, number]
type RGB = readonly [number, number, number]
export type NFTracerVariant = 'split-arcs' | 'split-rose' | 'nested-pie'

export interface NFTracerRecord {
  counts: ByStakeholder<number | null>
  correlations: ByStakeholder<number | null>
}

export interface NFTracerLayout {
  frame: Pair
  center: Pair
  radius: number
}

export interface NFTracerOptions {
  countAtFullRadius: number
  sizeScaling: 'area' | 'radius'
}

interface ArcObservation {
  centerlineRadius: number
  approxStrokeWidthPx: number
  clockwiseSupportDegreesIncludingRoundCaps: Pair
}

type NFTracerDisplay = {
  membershipRgb: ByStakeholder<RGB>
  positiveRgb: RGB | ByStakeholder<RGB>
  trackRgb?: RGB
  membershipRadii?: ByStakeholder<Pair>
  correlationArcSupport?: ByStakeholder<ArcObservation>
  correlationRadii?: ByStakeholder<Pair | number>
  outerRingRadii?: Pair
  membershipObservedFractions?: ByStakeholder<number>
}

interface NFTracerCommon {
  variant: NFTracerVariant
  record: NFTracerRecord | null
  layout: NFTracerLayout
}

export type NFTracerInput =
  | (NFTracerCommon & { inputKind: 'display-proxy'; sourceKey: string; display: NFTracerDisplay })
  | (NFTracerCommon & { inputKind: 'record'; options: NFTracerOptions })

type ShapeLayer = 'base' | 'membership-track' | 'correlation-track' | 'membership' | 'correlation'
export interface NFTracerShape {
  layer: ShapeLayer
  d: string
  color: string
  stakeholder?: Stakeholder
  strokeWidth?: number
  separatorWidth?: number
  count?: number | null
  correlation?: number | null
  sweep?: number
}

const colors: ByStakeholder<RGB> = { holder: [183, 183, 183], buyer: [102, 47, 135], seller: [166, 137, 182] }
const POSITIVE = 'rgb(250,29,57)'
const NEGATIVE = 'rgb(36,165,242)'
const TRACK = 'rgb(238,238,238)'
const rightAngles = [[-90, -30], [-30, 30], [30, 90]] as const
const leftAngles = [[210, 270], [150, 210], [90, 150]] as const
const finite = (n: unknown): n is number => typeof n === 'number' && Number.isFinite(n)
const pair = (p: Pair): boolean => Array.isArray(p) && p.length === 2 && p.every(finite)

function rgb(color: RGB) {
  if (!Array.isArray(color) || color.length !== 3 || !color.every(x => Number.isInteger(x) && x >= 0 && x <= 255)) {
    throw new Error('Invalid NFTracer RGB')
  }
  return `rgb(${color.join(',')})`
}

function readLayout({ frame, center, radius }: NFTracerLayout) {
  if (!pair(frame) || frame.some(v => v <= 0) || !pair(center) ||
      center.some((v, i) => v < 0 || v > frame[i]!) || !finite(radius) || radius <= 0 ||
      !Number.isFinite(radius + Math.max(...center))) throw new Error('Invalid NFTracer frame/radius')
}

function observedRadius(n: number) {
  if (!finite(n) || n < 0) throw new Error('Invalid NFTracer observed radius')
  return n
}

function range(p: Pair | number | undefined): Pair {
  if (!p || typeof p === 'number' || !pair(p) || p[0] < 0 || p[1] <= p[0]) {
    throw new Error('Invalid NFTracer observed radial bounds')
  }
  return p
}

function checkRecord(record: NFTracerRecord | null) {
  if (record === null) return { total: null, complete: false }
  if (!record.counts || !record.correlations) throw new Error('NFTracer requires counts and correlations')
  const counts = nftracerStakeholders.map(s => record.counts[s])
  for (const n of counts) {
    if (n !== null && (!Number.isSafeInteger(n) || n < 0)) throw new Error('NFTracer counts must be nonnegative integers or null')
  }
  for (const s of nftracerStakeholders) {
    const c = record.correlations[s]
    if (c !== null && (!finite(c) || Math.abs(c) > 1)) throw new Error('NFTracer correlation must be in [-1, 1] or null')
  }
  const total = counts.every(n => n !== null) ? counts.reduce((sum, n) => sum + n, 0) : null
  if (total !== null && !Number.isSafeInteger(total)) throw new Error('Invalid total NFTracer count')
  return { total, complete: total !== null && nftracerStakeholders.every(s => record.correlations[s] !== null) }
}

function ringPath(center: Pair, inner: number, outer: number, start: number, end: number) {
  const arc = (lo: number, hi: number) => annularPath(center[0], center[1], outer, inner, lo, hi)
  return end - start >= 360 ? `${arc(start, start + 180)} ${arc(start + 180, start + 360)}` : arc(start, end)
}

function strokeArc(center: Pair, r: number, from: number, to: number) {
  const start = polar(center[0], center[1], r, from), end = polar(center[0], center[1], r, to)
  return `M ${start.x} ${start.y} A ${r} ${r} 0 ${Math.abs(to - from) > 180 ? 1 : 0} ${to > from ? 1 : 0} ${end.x} ${end.y}`
}

function positive(c: NFTracerDisplay['positiveRgb'], s: Stakeholder) {
  return rgb(Array.isArray(c) ? c as unknown as RGB : (c as ByStakeholder<RGB>)[s])
}

function renderer(center: Pair, record: NFTracerRecord | null) {
  const shapes: NFTracerShape[] = []
  const info = (s: Stakeholder | undefined) => ({
    stakeholder: s, count: s && record ? record.counts[s] : undefined,
    correlation: s && record ? record.correlations[s] : undefined,
  })
  function sector(layer: ShapeLayer, s: Stakeholder | undefined, fill: string,
    inner: number, outer: number, bounds: Pair, separatorWidth = 0) {
    const [from, to] = bounds
    if (outer > inner && to > from) shapes.push({
      layer, ...info(s), color: fill, sweep: to - from, separatorWidth,
      d: ringPath(center, inner, outer, from, to),
    })
  }
  function arc(layer: ShapeLayer, s: Stakeholder, fill: string,
    r: number, w: number, start: number, end: number) {
    if (start !== end && r > 0 && w > 0) shapes.push({
      layer, ...info(s), color: fill, strokeWidth: w, sweep: Math.abs(start - end),
      d: strokeArc(center, r, start, end),
    })
  }
  return { shapes, sector, arc }
}

function nested(r: ReturnType<typeof renderer>, shares: ByStakeholder<number>,
  radii: Pair, insideRadius: (s: Stakeholder) => number,
  membership: (s: Stakeholder) => string, correlation: (s: Stakeholder) => string) {
  const total = nftracerStakeholders.reduce((sum, s) => sum + shares[s], 0)
  let start = -90
  if (total <= 0) return
  for (const s of nftracerStakeholders) {
    const end = start + 360 * shares[s] / total
    r.sector('membership', s, membership(s), radii[0], radii[1], [start, end])
    r.sector('correlation', s, correlation(s), 0, insideRadius(s), [start, end], 1.05)
    start = end
  }
}

function observed(data: Extract<NFTracerInput, { inputKind: 'display-proxy' }>, r: ReturnType<typeof renderer>) {
  const { display: d, layout: { radius } } = data
  if (!d?.membershipRgb || !d.positiveRgb || !data.sourceKey) throw new Error('Invalid NFTracer source display')
  const fill = (s: Stakeholder) => rgb(d.membershipRgb[s])
  if (data.variant === 'nested-pie') {
    const shares = d.membershipObservedFractions
    if (!shares || !nftracerStakeholders.every(s => finite(shares[s]) && shares[s] >= 0 && shares[s] <= 1)) {
      throw new Error('Invalid NFTracer membership shares')
    }
    nested(r, shares, range(d.outerRingRadii), s => observedRadius(d.correlationRadii?.[s] as number),
      fill, s => positive(d.positiveRgb, s))
    return
  }
  const track = rgb(d.trackRgb ?? [238, 238, 238])
  const isRose = data.variant === 'split-rose'
  if (isRose) r.sector('base', undefined, track, range(d.membershipRadii?.buyer)[0], radius, [-90, 270])
  for (const [i, s] of nftracerStakeholders.entries()) {
    const [inner, outer] = range(d.membershipRadii?.[s])
    const half = rightAngles[i]!
    r.sector('membership-track', s, track, inner, radius, half, isRose ? 0 : 2.6)
    r.sector('membership', s, fill(s), inner, outer, half, isRose ? 3.3 : 2.65)
    if (isRose) {
      const [lo, hi] = range(d.correlationRadii?.[s])
      r.sector('correlation', s, positive(d.positiveRgb, s), lo, hi, leftAngles[i]!, 3.35)
    } else {
      const a = d.correlationArcSupport?.[s]
      if (!a || !pair(a.clockwiseSupportDegreesIncludingRoundCaps) ||
          a.approxStrokeWidthPx <= 0 || a.approxStrokeWidthPx >= 2 * a.centerlineRadius) {
        throw new Error('Invalid NFTracer observed arc')
      }
      const rad = observedRadius(a.centerlineRadius), width = observedRadius(a.approxStrokeWidthPx)
      const correction = Math.asin(width / (2 * rad)) * 180 / Math.PI
      const [min, max] = a.clockwiseSupportDegreesIncludingRoundCaps
      const start = max - correction, end = min + correction
      if (start <= end || start > 270 || end < 90) throw new Error('Invalid NFTracer observed arc extent')
      r.arc('correlation-track', s, track, rad, width, start, 360 - start)
      r.arc('correlation', s, positive(d.positiveRgb, s), rad, width, start, end)
    }
  }
}

function raw(data: Extract<NFTracerInput, { inputKind: 'record' }>, r: ReturnType<typeof renderer>, quantityRadius: number | null) {
  const { record } = data
  if (record === null || quantityRadius === 0) return
  const radius = quantityRadius ?? data.layout.radius
  const count = record.counts, score = record.correlations
  const paint = (s: Stakeholder) => score[s] !== null && score[s]! < 0 ? NEGATIVE : POSITIVE
  if (data.variant === 'nested-pie') {
    if (quantityRadius !== null) nested(r, count as ByStakeholder<number>, [radius * .79, radius],
      s => radius * .78 * Math.abs(score[s] ?? 0), s => rgb(colors[s]), paint)
    return
  }
  const maximum = Math.max(0, ...nftracerStakeholders.map(s => count[s] ?? 0))
  const inner = radius * .29, isRose = data.variant === 'split-rose'
  for (const [i, s] of nftracerStakeholders.entries()) {
    if (quantityRadius !== null && maximum > 0) {
      r.sector('membership-track', s, TRACK, inner, radius, rightAngles[i]!, radius * .018)
      r.sector('membership', s, rgb(colors[s]), inner,
        inner + (radius - inner) * (count[s]! / maximum), rightAngles[i]!, radius * .02)
    }
    const correlation = score[s]
    if (correlation !== null && correlation !== 0) {
      if (isRose) r.sector('correlation', s, paint(s), inner, inner + (radius - inner) * Math.abs(correlation),
        leftAngles[i]!, radius * .02)
      else {
        const rad = radius * (.38 + .265 * i), width = radius * .175
        const start = 256 + i * 3
        r.arc('correlation-track', s, TRACK, rad, width, start, 360 - start)
        r.arc('correlation', s, paint(s), rad, width, start, start - (start - (360 - start)) * Math.abs(correlation))
      }
    }
  }
}

export function nftracerStakeholderGeometry(data: NFTracerInput) {
  if (!data || !['record', 'display-proxy'].includes(data.inputKind) ||
      !['split-arcs', 'split-rose', 'nested-pie'].includes(data.variant)) throw new Error('Invalid NFTracer input')
  readLayout(data.layout)
  const { total, complete } = checkRecord(data.record)
  const r = renderer(data.layout.center, data.record)
  let quantityRadius = null
  if (data.inputKind === 'display-proxy') {
    observed(data, r)
  } else {
    const { countAtFullRadius, sizeScaling } = data.options
    if (!Number.isSafeInteger(countAtFullRadius) || countAtFullRadius <= 0 ||
        !['area', 'radius'].includes(sizeScaling) || (total !== null && total > countAtFullRadius)) {
      throw new Error('Invalid NFTracer count-to-radius domain')
    }
    const fraction = total === null ? null : total / countAtFullRadius
    if (fraction !== null) quantityRadius = data.layout.radius * (sizeScaling === 'area' ? Math.sqrt(fraction) : fraction)
    raw(data, r, quantityRadius)
  }
  const unknown = data.record === null || nftracerStakeholders.every(s =>
    data.record!.counts[s] === null && data.record!.correlations[s] === null)
  return { shapes: r.shapes, frame: data.layout.frame, variant: data.variant, inputKind: data.inputKind,
    sourceKey: data.inputKind === 'display-proxy' ? data.sourceKey : undefined,
    quantityRadius, totalCount: total, state: data.inputKind === 'display-proxy' ? 'display'
      : unknown ? 'unknown' : total === 0 ? 'empty' : complete ? 'ready' : 'partial' }
}
