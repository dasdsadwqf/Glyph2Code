// Cross-field rules for optional reference adapters. These are available
// to independently supplied domains even when a task does not select them.
import matchpadEvents from './matchpad-events.json' with { type: 'json' }
import { sum } from './bounds.mjs'
import { compare } from './types.mjs'
import { distribution } from './distributions.mjs'

const badges = new Map(matchpadEvents.map(({ id, values = [] }) => [id, values]))
function matchpad(excluded, optional) {
  return {
    valid: ({ event, value }) => value === null || (event !== excluded && badges.get(event)?.includes(value)),
    construct(r, rng) {
      if (!this.valid(r)) r.value = null
      if (!optional) return
      const variant = rng.randrange(3)
      if (variant === 0) delete r.players
      if (variant < 2) delete r.diagramStyle
    }
  }
}
const styles = {
  scrum: ['stick', 'refined', 'silhouette'], lineout: ['contemporary', 'silhouette'],
  'phase-ball': ['poster', 'silhouette']
}

const sharedLengths = {
  valid: r => !r.shared || r.sourceLength === r.targetLength,
  construct(r) {
    if (r.shared) r.targetLength = r.sourceLength
  }
}

const baobab = {
  valid: ({ distribution: d }) => !d || d.counts.every(row => row.length === d.baseline.length),
  construct({ distribution: d }) {
    if (!d) return
    for (const row of d.counts) {
      while (row.length < d.baseline.length) row.push(row.at(-1))
      row.length = d.baseline.length
    }
  }
}

const markFields = { bar: ['kind', 'x', 'width', 'baseline', 'scale'], slope: ['kind', 'center', 'length', 'thickness'] }
const representations = [['inner', 'outer'], ['center', 'major', 'minor', 'zoom', 'bearing']]
const includes = (record, fields) => fields.every(k => Object.hasOwn(record, k))
const exactly = (record, fields) => Object.keys(record).length === fields.length && includes(record, fields)
const fits = (v, [lo, hi]) => v === null || (lo <= v && v <= hi)

const dicon = {
  valid({ dataset: data, options }) {
    if (!data?.rows?.length) return true
    const features = data.features
    if (data.rows.some(row => row.values.length !== features.length ||
        row.values.some((v, i) => !fits(v, features[i].domain)))) return false
    if (data.rows.some(row => row.values.includes(null)) ||
        !data.rows.some(row => row.values.some((v, i) => v > features[i].domain[0]))) return true
    if (options.shape === 'moments' && (options.moments.kurtosis === null || options.moments.skew === null)) return true
    const ids = new Set(data.rows.map(r => r.id))
    return options.highlightedEntityIds.every(id => ids.has(id))
  },
  construct({ dataset: data, options }, rng) {
    if (!data?.rows?.length) return
    for (const row of data.rows) {
      for (const [i, v] of row.values.entries()) {
        if (i >= data.features.length) break
        const domain = data.features[i].domain
        if (!fits(v, domain)) row.values[i] = rng.uniform(Math.max(0, domain[0]), Math.min(1, domain[1]))
      }
    }
    const ids = new Set(data.rows.map(r => r.id))
    options.highlightedEntityIds = options.highlightedEntityIds.filter(id => ids.has(id))
  }
}

export const relations = {
  'matchpad-abstract': matchpad('phase-ball', false),
  'matchpad-metaphor': matchpad('referee', true),
  'matchpad-pictogram': {
    valid: r => styles[r.event].includes(r.illustration),
    construct(r, rng) {
      if (!this.valid(r)) r.illustration = rng.choice(styles[r.event])
    }
  },
  'diffline-condensed': sharedLengths,
  'diffline-rectangular': sharedLengths,
  'diffline-trapezoid': sharedLengths,
  'baobab-node': baobab,
  'baobab-attribute': baobab,
  dicon,
  'bus-transfer-share': {
    valid({ record: { flow } }) {
      const { routeTransfers: route, totalTransfers: total } = flow
      return flow.kind !== 'counts' || route === null || total === null || route <= total
    },
    construct(r) {
      const { flow } = r.record
      if (!this.valid(r)) [flow.routeTransfers, flow.totalTransfers] = [flow.totalTransfers, flow.routeTransfers]
    }
  },
  'concept-eva-glyph': {
    valid: ({ record: { documentSections: s } }) => !s?.length || Math.max(...s) <= 0.8 * sum(s),
    construct(r, rng) {
      if (this.valid(r)) return
      const items = r.record.documentSections
      if (items.length === 1) {
        items[0] = 0
        return
      }
      const peak = items.indexOf(Math.max(...items))
      const other = rng.choice([...items.keys()].filter(i => i !== peak))
      items[other] = Math.max(items[other], Math.ceil(items[peak] / 4))
    }
  },
  'contovi-argumentation': {
    valid: r => r.words > 0 || !r.stanceHits.some(Boolean),
    construct(r) {
      if (r.words === 0) r.stanceHits.fill(0)
    }
  },
  'go-compass': {
    valid: ({ mode, signal }) => mode === 'none' ? signal === null :
      signal !== null && (mode !== 'positive' || signal >= 0),
    construct(r, rng) {
      if (r.mode === 'none') r.signal = null
      else if (!this.valid(r)) r.signal = rng.uniform(r.mode === 'positive' ? 0 : -1, 1)
    }
  },
  'hipiler-matrix': {
    valid: ({ record: r }) => r.annotations.every(a => a.box[2] <= (r.matrix[0]?.length ?? 0) &&
      a.box[3] <= r.matrix.length),
    construct({ record: r }) {
      if (r.matrix.length < 2) r.annotations = []
      else for (const layer of r.annotations) layer.box[3] = Math.min(layer.box[3], r.matrix.length)
    }
  },
  'implicit-document-cluster': {
    valid: r => r.record.view.light.some(Boolean),
    construct(r) {
      if (!this.valid(r)) r.record.view.light[2] = 1
    }
  },
  'inclusiviz-filter-bubble': {
    valid: ({ record: { groups } }) => groups === null || Math.abs(sum(groups.map(g => g.share)) - 1) <= 1e-6,
    construct({ record: { groups } }) {
      if (!groups?.length) return
      const shares = distribution(groups.map(g => g.share))
      groups.forEach((group, i) => { group.share = shares[i] })
    }
  },
  'moba-tower': {
    valid: r => (r.companions ?? []).every(e => e.record.eventId !== r.record.eventId),
    construct(r) {
      if (!this.valid(r)) r.companions[0].record.eventId = r.record.eventId === 'example-1' ? 'example-2' : 'example-1'
    }
  },
  ovis: {
    valid: r => ['left', 'right'].every(k => r[k].density.some(([, weight]) => weight > 0)),
    construct(r, rng) {
      if (rng.getrandbits(1)) delete r.riskThreshold
      for (const key of ['left', 'right']) {
        const { density } = r[key]
        // Assignment evaluates the random weight before choosing its slot.
        if (!density.some(([, w]) => w > 0)) {
          const weight = rng.uniform(1, 6)
          rng.choice(density)[1] = weight
        }
      }
    }
  },
  'persistent-cluster-radar': {
    valid: ({ band }) => !band || band.minimum.every((v, i) => v <= band.maximum[i]),
    construct({ band }) {
      if (!band) return
      for (const [i, lower] of band.minimum.entries()) {
        if (lower > band.maximum[i]) [band.minimum[i], band.maximum[i]] = [band.maximum[i], lower]
      }
    }
  },
  relmap: {
    valid: r => (r.mean === null) === (r.lower === null) && (r.lower === null) === (r.upper === null),
    construct(r, rng) {
      if (r.mean === null) r.lower = r.upper = null
      else [r.lower, r.upper] = [r.lower ?? rng.uniform(-1, 1), r.upper ?? rng.uniform(-1, 1)].sort(compare)
    }
  },
  'scalar-uncertainty': {
    valid: r => r.mode !== 'unimodal' || (r.record?.components ?? []).filter(item => item.weight > 0).length <= 1,
    construct(r) {
      if (!this.valid(r)) for (const item of r.record.components.slice(1)) item.weight = 0
    }
  },
  'speech-twin': {
    valid: r => !r.positionDistribution || r.positionDistribution.components.some(item => item.weight > 0),
    construct(r, rng) {
      if (!this.valid(r)) rng.choice(r.positionDistribution.components).weight = 1
    }
  },
  'stress-kite': {
    valid: r => representations.some(fields => exactly(r, fields)),
    construct(r, rng) {
      if (representations.every(fields => includes(r, fields))) {
        for (const key of rng.choice(representations)) delete r[key]
      }
    }
  },
  'targetvue-behavior': {
    valid: r => r.bands.every(b => b[2] <= b[3]),
    construct(r) {
      for (const b of r.bands) b[3] = Math.max(b[2], b[3])
    }
  },
  'tender-spatial-diagram': {
    valid: r => [r.first, r.second].every(([a, b, c]) => a === 1 && 1 >= b && b >= c && c >= 0),
    construct(r) {
      for (const row of [r.first, r.second]) row.sort((a, b) => b - a)
    }
  },
  'tonal-harmony': {
    valid: r => !r.present || r.harmonicClass === 'diminished' || r.chordKey !== 'indeterminate',
    construct(r, rng) {
      if (!this.valid(r)) r.chordKey = rng.choice([null, ...Array(12).keys()])
    }
  },
  'value-delta': {
    valid: r => exactly(r.mark, markFields[r.mark.kind]),
    construct(r) {
      const keep = markFields[r.mark.kind]
      for (const key of Object.keys(r.mark)) if (!keep.includes(key)) delete r.mark[key]
    }
  },
  'viscas-location': {
    valid({ record: r }) {
      if (r?.totalEvents == null) return true
      const known = sum(r.binCounts.filter(n => n !== null))
      return r.binCounts.includes(null) ? r.totalEvents >= known : r.totalEvents === known
    },
    construct(r) {
      if (!this.valid(r)) r.record.totalEvents = sum(r.record.binCounts.filter(n => n !== null))
    }
  },
  'workflow-plan': {
    valid: r => r.parallel.length <= r.steps,
    construct(r) { r.parallel.splice(r.steps) }
  }
}
