// Geometric constraints for calibrated motifs, acyclic branch layouts
// and convex hulls. Keep constants and operation order in source units.
import { compare } from './types.mjs'
import { sum } from './bounds.mjs'
import { hullDirection } from './angles.mjs'

const columnStep = 855 / 78
const squareSize = columnStep * 0.4
const rowStep = 15.23665591961568

function slot(position, origin, step) {
  const value = (position - origin) / step
  const nearest = Math.round(value)
  return Math.abs(nearest - value) <= 1e-7 ? nearest : null
}

const staircase = {
  valid({ headY, edges, columnStep: step, squareSize: size }) {
    const rows = new Set(edges.map(e => slot(e.leafY, headY, rowStep)))
    const cols = new Set(edges.map(e => slot(e.x, edges[0].x, columnStep)))
    return step === columnStep && size === squareSize && !rows.has(null) && !rows.has(0) && !cols.has(null) &&
      rows.size === edges.length && cols.size === edges.length
  },
  construct(r, rng) {
    const count = r.edges.length
    const slots = rng.sampleRange(0, Math.min(12, count + 3), count).sort(compare)
    const left = 176 / 2 - (slots[0] + slots.at(-1)) * columnStep / 2 + rng.uniform(-5, 5)
    const first = rng.uniform(13, 18)
    const [head, ...leaves] = rng.sampleRange(0, 34, count + 1)
    r.headY = first + head * rowStep
    r.columnStep = columnStep
    r.squareSize = squareSize
    r.edges = slots.map((slot, i) => ({ x: left + slot * columnStep, leafY: first + leaves[i] * rowStep }))
  }
}

const hatched = {
  valid({ anchors, edges }) {
    const [upper, lower] = anchors
    if (lower - upper < 2 || lower - upper > 6 || !edges.length || edges.length % 2) return false
    const seen = [new Set(), new Set()]
    for (const [i, edge] of edges.entries()) {
      const side = i % 2
      const anchor = anchors[side]
      if (!edge.includes(anchor)) return false
      const span = edge[0] === anchor ? edge[1] : edge[0]
      if (!(upper < span && span < lower) || seen[side].has(span)) return false
      seen[side].add(span)
    }
    return seen[0].isSubsetOf(seen[1])
  },
  construct(r, rng) {
    const upper = rng.randint(0, 2)
    const lower = upper + rng.randint(2, 6)
    const spans = rng.sampleRange(upper + 1, lower, rng.randint(1, lower - upper - 1))
    const ends = rng.sample(spans, spans.length)
    r.anchors = [upper, lower]
    r.edges = spans.flatMap((start, i) => [[upper, start], [ends[i], lower]])
  }
}

function forest(nodes, pairs) {
  const parent = new Map(nodes.map(node => [node, node]))
  function root(node) {
    while (node !== parent.get(node)) node = parent.get(node)
    return node
  }
  return pairs.filter(([a, b]) => {
    if (!parent.has(a) || !parent.has(b)) return false
    const x = root(a), y = root(b)
    if (x === y) return false
    parent.set(x, y)
    return true
  })
}

const fingers = {
  valid({ branches, links, positions }) {
    if (positions !== null && (positions.length !== branches.length || new Set(positions).size !== positions.length)) {
      return false
    }
    if (branches.some(b => b.tip < b.root || (b.density !== null &&
      (b.density[0].offset !== 0 || b.density.at(-1).offset !== 1)))) return false
    const lookup = new Map(branches.map(b => [b.id, b]))
    for (const link of links) {
      for (const end of ['from', 'to']) {
        const branch = lookup.get(link[end])
        const depth = link[end + 'Depth']
        if (!branch || depth < branch.root || depth > branch.tip) return false
      }
    }
    return forest([...lookup.keys()], links.map(({ from, to }) => [from, to])).length === links.length
  },
  construct(r, rng) {
    for (const branch of r.branches) {
      branch.tip = Math.max(branch.tip, branch.root)
      if (branch.density !== null) {
        branch.density[0].offset = 0
        branch.density.at(-1).offset = 1
      }
    }
    if (r.positions !== null) r.positions = rng.sampleRange(0, 2200, r.branches.length)
    const lookup = new Map(r.branches.map(b => [b.id, b]))
    const nodes = [...lookup.keys()]
    if (r.selected.length > nodes.length) r.selected = rng.sample(nodes, nodes.length)
    const possible = nodes.flatMap((a, i) => nodes.slice(i + 1).map(b => [a, b]))
    rng.shuffle(possible)
    const depth = node => rng.uniform(lookup.get(node).root, lookup.get(node).tip)
    r.links = forest(nodes, possible).slice(0, r.links.length).map(([from, to], i) => ({
      ...r.links[i], from, to, fromDepth: depth(from), toDepth: depth(to)
    }))
  }
}

const tau = 2 * Math.PI
const cross = (a, b, p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
const edges = points => points.map((a, i) => [a, points[(i + 1) % points.length]])
const doubleArea = points => sum(edges(points).map(([a, b]) => a[0] * b[1] - a[1] * b[0]))

function convexBoundary(count, width, height, rng) {
  const x = rng.uniform(0.39, 0.61) * width, y = rng.uniform(0.39, 0.61) * height
  const rx = rng.uniform(0.14, 0.37) * width, ry = rng.uniform(0.14, 0.37) * height
  const division = tau / count, direction = rng.choice([-1, 1]), phase = rng.uniform(0, tau)
  return Array.from({ length: count }, (_, i) => {
    const angle = phase + direction * division * (i + rng.uniform(-0.14, 0.14))
    const [cos, sin] = hullDirection(angle)
    return [x + rx * cos, y + ry * sin]
  })
}

const voronoi = {
  valid({ hull, sites = [] }) {
    const area = doubleArea(hull) / 2
    if (Math.abs(area) < 1e-10 || new Set(hull.map(String)).size !== hull.length ||
        new Set(sites.map(s => [s.x, s.y].join(','))).size !== sites.length) return false
    return edges(hull).every(([a, b]) => hull.every(p => Math.sign(area) * cross(a, b, p) >= -1e-7))
  },
  construct(r, rng) {
    r.hull = convexBoundary(r.hull.length, 475, 410, rng)
    const ids = r.sites.map(s => s.id)
    if (r.selected.some(key => !ids.includes(key))) r.selected = rng.sample(ids, Math.min(ids.length, r.selected.length))
  }
}

const coverage = {
  valid({ polygon }) {
    const points = polygon.filter((p, i) => !i || String(p) !== String(polygon[i - 1]))
    if (points.length > 1 && String(points[0]) === String(points.at(-1))) points.pop()
    if (points.length < 3 || !doubleArea(points)) return false
    const segments = edges(points)
    return segments.every(([a, b], i) => segments.slice(i + 2).every(([c, d]) =>
      cross(a, b, c) * cross(a, b, d) >= 0 || cross(c, d, a) * cross(c, d, b) >= 0))
  },
  construct(r, rng) {
    const points = r.polygon
    const cx = sum(points.map(p => p[0])) / points.length
    const cy = sum(points.map(p => p[1])) / points.length
    const angle = p => Math.atan2(p[1] - cy, p[0] - cx)
    r.polygon = points.toSorted((a, b) => angle(a) - angle(b))
    if (!this.valid(r)) r.polygon = convexBoundary(points.length, 600, 650, rng)
  }
}

export const layout = {
  'gav-cell': coverage,
  'biofabric-motif-staircase': staircase,
  'biofabric-motif-hatched': hatched,
  'finger-linear': fingers,
  'finger-voronoi': voronoi
}
