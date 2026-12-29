// Layout and connectivity constraints for optional reference adapters.
import { compare } from './types.mjs'
import { sum } from './bounds.mjs'
import { hullDirection } from './angles.mjs'

const edge = (a, b, n) => a !== b && a >= 0 && a < n && b >= 0 && b < n
const limit = node => [0.526098 - 0.200433, 0.985079 - 0.570537][node.hop - 1] + (node.radialOffset ?? 0)

function trafficPoints(nodes) {
  return new Map(nodes.map(n => [n.id, [n.x * 120 + 1, n.y * 119 + 1]]))
}
function arrow(points, a, b) {
  if (!points.has(a) || !points.has(b)) return false
  const [x, y] = points.get(a), [u, v] = points.get(b)
  return Math.hypot(u - x, v - y) >= 1e-8
}

const traffic = {
  valid(r) {
    const points = trafficPoints(r.nodes)
    return points.size === r.nodes.length && r.links.every(e => points.has(e.from) && points.has(e.to)) &&
      r.ends.every(e => arrow(points, e.from, e.tip))
  },
  construct(r, rng) {
    const points = trafficPoints(r.nodes)
    const keys = [...points.keys()]
    if (!keys.length) {
      r.links = []
      r.ends = []
      return
    }
    for (const link of r.links) {
      if (!points.has(link.from) || !points.has(link.to)) {
        const [from, to] = keys.length > 1 ? rng.sample(keys, 2) : [keys[0], keys[0]]
        Object.assign(link, { from, to })
      }
    }
    const pairs = keys.flatMap((a, i) => keys.slice(i + 1).filter(b => arrow(points, a, b)).map(b => [a, b]))
    if (!pairs.length) r.ends = []
    for (const head of r.ends) {
      if (arrow(points, head.from, head.tip)) continue
      const [a, b] = rng.choice(pairs)
      const [from, tip] = rng.getrandbits(1) ? [a, b] : [b, a]
      Object.assign(head, { from, tip })
    }
  }
}

const tau = 2 * Math.PI
const angle = ({ direction: [x, y] }) => Math.atan2(y, x)
const positive = value => value < 0 ? value + tau : value

const circular = {
  valid({ axes }) {
    if (!axes.every(a => a.direction.some(Boolean))) return false
    const angles = axes.map(angle)
    const steps = angles.map((value, i) => positive(angles[(i + 1) % angles.length] - value))
    return steps.every(Boolean) && Math.abs(sum(steps) - tau) <= 1e-9 * Math.max(sum(steps), tau)
  },
  construct({ axes }) {
    const origin = angle(axes[0])
    axes.sort((a, b) => positive(angle(a) - origin) - positive(angle(b) - origin))
  }
}

function* distances(r) {
  for (const item of r.collaborators) {
    if (r.hideUnmatched && !item.matched) continue
    const [horizontal] = hullDirection(item.bearing * (Math.PI / 180))
    if (horizontal < 0) yield [item, (80 / 5 - 2) / -horizontal]
  }
}

const speed = {
  valid({ speedRange: range }) {
    if (!range) return true
    const [lo, hi] = range.range, [q1, q3] = range.quartiles
    return lo <= q1 && q1 <= q3 && q3 <= hi && [range.rangeRadii, range.quartileRadii].every(([a, b]) => a <= b)
  },
  construct({ speedRange: range }) {
    if (!range) return
    const [lo, q1, q3, hi] = [...range.range, ...range.quartiles].sort(compare)
    range.range = [lo, hi]
    range.quartiles = [q1, q3]
    range.rangeRadii.sort(compare)
    range.quartileRadii.sort(compare)
  }
}

export const networks = {
  'traffic-jam': traffic,
  'on-tube-star': circular,
  'smartadp-dashboard': speed,
  'smartadp-location': {
    valid: r => r.members.every(m => m.start <= m.end && m.end - m.start < 360),
    construct(r, rng) {
      for (const m of r.members) {
        if (m.end < m.start || m.end - m.start >= 360) m.end = rng.uniform(m.start, Math.min(280, m.start + 359.999))
      }
    }
  },
  'semiconlens-paired-arcs': {
    valid: ({ sectors }) => sectors.every((s, i) => s.start < s.end && s.inner < s.outer &&
      (!i || sectors[i - 1].end <= s.start)),
    construct(r, rng) {
      if (this.valid(r)) return
      const cuts = Array.from({ length: 6 }, (_, i) => rng.uniform(1, i === 5 ? 359 : 310)).sort(compare)
      for (const [i, sector] of r.sectors.entries()) {
        sector.start = cuts[2 * i]
        sector.end = cuts[2 * i + 1]
        if (sector.inner >= sector.outer) sector.outer = rng.uniform(sector.inner + 0.001, 160)
      }
    }
  },
  'popi-list': {
    valid: r => [...distances(r)].every(([item, bound]) => item.distance <= bound + 1e-10),
    construct(r, rng) {
      for (const [item, bound] of distances(r)) if (item.distance > bound) item.distance = rng.uniform(bound / 2, bound)
    }
  },
  'protego-segments': {
    valid: r => r.nodes.every(n => (n.innerOffset ?? 0) <= limit(n) + 1e-12) &&
      (r.edges ?? []).every(([a, b]) => edge(a, b, r.nodes.length)),
    construct(r, rng) {
      for (const node of r.nodes) if ((node.innerOffset ?? 0) > limit(node)) node.innerOffset = rng.uniform(-0.1, limit(node))
      const n = r.nodes.length
      if (r.edges) r.edges = n < 2 ? [] : r.edges.map(e => edge(e[0], e[1], n) ? e : rng.sampleRange(0, n, 2))
    }
  },
  'suggestive-structure': {
    valid: r => r.links.every(link => link.every(i => 0 <= i && i < r.nodes.length)),
    construct(r, rng) {
      const count = r.nodes.length
      r.links = r.links.map(link => link.map(i => i < count ? i : rng.randrange(count)))
    }
  },
  'ranking-wheel': {
    valid: r => r.nodeOccurrence.length <= r.nodeCount && [r.edges, r.baselineEdges].every(items =>
      items.every(([a, b]) => edge(a, b, r.nodeCount))),
    construct(r, rng) {
      r.nodeOccurrence.splice(r.nodeCount)
      for (const e of [...r.edges, ...r.baselineEdges]) {
        if (e[0] >= r.nodeCount || e[1] >= r.nodeCount || e[0] === e[1]) e.splice(0, 2, ...rng.sampleRange(0, r.nodeCount, 2))
      }
    }
  },
  'motion-glyph': {
    valid: ({ nodes, edges }) => !nodes || !edges ? nodes === edges : edges.every(e => edge(e.from, e.to, nodes.length)),
    construct(r, rng) {
      if (r.nodes === null) r.edges = null
      else if (r.edges === null || r.nodes.length < 2) r.edges = []
      else {
        for (const e of r.edges) {
          if (!edge(e.from, e.to, r.nodes.length)) [e.from, e.to] = rng.sampleRange(0, r.nodes.length, 2)
        }
      }
    }
  }
}
