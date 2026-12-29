// A guard may first construct a candidate and must then validate it. Only
// the validator participates in validDomainRecord, so it must be read-only.
import { preciseSum, nextAfter } from './geometry.mjs'
import { strictValues, compare, resize } from './types.mjs'
import { layout } from './layout.mjs'
import { distributions } from './distributions.mjs'
import { relations } from './relations.mjs'
import { networks } from './networks.mjs'
import { tables } from './tables.mjs'

const agent = {
  valid: r => r.agentCount !== 1 || r.departments.filter(d => d.weight > 0).length <= 1,
  construct(r, rng) {
    if (r.agentCount !== 1) return
    const known = r.departments.filter(d => d.weight > 0)
    if (known.length <= 1) return
    const selected = rng.choice(known)
    for (const d of known) if (d !== selected) d.weight = 0
  }
}

const rasipam = [['courtCell', 'position'], ['technique', 'technique'], ['heightLevel', 'secondary']]
const pixelLayers = ({ profile }) => [profile.distribution, profile.selectedDistribution]
const pixelMass = cell => preciseSum(cell.map(([_, weight]) => weight))
const normalizedMass = mass => Math.abs(mass - 1) <= 0.0002 + 1e-12

export const guards = new Map(Object.entries({
  ...layout,
  ...distributions,
  ...relations,
  ...networks,
  ...tables,
  'agent-vis-bars': agent,
  'agent-vis-radar': agent,
  'agent-vis-radial': agent,
  'animated-edge': {
    valid: ({ pattern, frequency, speed }) => !pattern.length || !frequency || !speed ||
      frequency / speed <= Math.floor(4096 / pattern.length) - 2,
    construct(r) {
      if (!this.valid(r)) r.speed = nextAfter(r.frequency / (Math.floor(4096 / r.pattern.length) - 2), 1)
    }
  },
  'controversy-divergence': { valid: r => r.ratings.some(x => x > 0) },
  'demowiz-action': {
    valid: ({ record: r }) => r.kind !== 'guide' || r.timestamp == null || r.nextTimestamp == null ||
      r.timestamp <= r.nextTimestamp,
    construct(row) {
      const r = row.record
      if (!this.valid(row)) [r.timestamp, r.nextTimestamp] = [r.nextTimestamp, r.timestamp]
    }
  },
  'disk-arrow': {
    valid: r => r.options.zeroDirection === 'ignore' || r.vectors.every(v => v.some(Boolean)),
    construct(r) {
      if (!this.valid(r)) r.options.zeroDirection = 'ignore'
    }
  },
  'dropout-timeline': {
    valid: r => !r.outerRadius || !r.clickShares.some(Boolean) || r.innerRadius < r.outerRadius,
    construct(r, rng) {
      if (!this.valid(r)) r.innerRadius = rng.random() * r.outerRadius
    }
  },
  'edit-history-aggregate': {
    valid: r => (r.record?.editors ?? []).every(e => e.revisionCount !== 0 || e.representative === null),
    construct(r) {
      for (const editor of r.record?.editors ?? []) if (editor.revisionCount === 0) editor.representative = null
    }
  },
  'finger-treemap': {
    valid: r => r.area === 0 || r.weights.some(x => x > 0),
    construct(r, rng) {
      if (!this.valid(r)) r.weights[rng.randrange(r.weights.length)] = 1
    }
  },
  'ganviz-classification': {
    valid: r => r.mode !== 'thumbnail' || new Set(r.record?.samples?.map(s => s.truth)).size <= 1,
    construct(r, rng) {
      if (this.valid(r)) return
      const samples = r.record.samples
      const truth = rng.choice([...new Set(samples.map(s => s.truth))].sort(compare))
      for (const sample of samples) sample.truth = truth
    }
  },
  'maico-piano': {
    valid: r => r.notes.every(([_, a, b]) => 0 <= a && a < b && b <= r.steps),
    construct({ notes, steps }) {
      for (const note of notes) {
        const [a, b] = note.slice(1).sort(compare)
        note[1] = a === b ? 0 : a * steps / 128
        note[2] = a === b ? steps : b * steps / 128
      }
    }
  },
  'maico-pitch-strip': {
    valid: ({ bands }) => bands.every(([_, a, b], i) =>
      0 <= a && a < b && b <= 1 && (!i || bands[i - 1][2] <= a)),
    construct({ bands }, rng) {
      const cuts = strictValues(bands.flatMap(b => b.slice(1)), { type: 'number', min: 0, max: 1 }, rng)
      for (const [i, band] of bands.entries()) {
        band[1] = cuts[i * 2]
        band[2] = cuts[i * 2 + 1]
      }
    }
  },
  'maico-voice-lines': {
    valid({ data: { voices, intervals } }) {
      const count = voices[0].length
      return voices.every(v => v.length === count) && intervals.every(b => b.length === count - 1)
    },
    construct({ data: { voices, intervals } }, rng) {
      const count = voices[0].length
      for (const v of voices.slice(1)) resize(v, count, () => rng.uniform(0, 80))
      for (const b of intervals) resize(b, count - 1, () => rng.randrange(5) === 0 ? null : rng.uniform(-12, 12))
    }
  },
  'network-pile': {
    valid: r => r.category !== 'neutral' || r.count === 1,
    construct(r) {
      if (!this.valid(r)) r.count = 1
    }
  },
  noodles: {
    valid: r => r.record?.values == null || r.options.outerRankLimit == null ||
      r.options.outerRankLimit <= r.record.values.length,
    construct(r, rng) {
      if (!this.valid(r)) r.options.outerRankLimit = rng.randint(0, r.record.values.length)
    }
  },
  'rasipam-hit': {
    valid: ({ record: r }) => rasipam.every(([k, b]) => (r[k] === null) === (r.frequencies[b] === 'unknown')),
    construct({ record: r }, rng) {
      for (const [field, band] of rasipam) {
        if (r[field] === null) r.frequencies[band] = 'unknown'
        else if (r.frequencies[band] === 'unknown') {
          r.frequencies[band] = rng.choice(['at-most-20', '20-to-50', '50-to-99', '100'])
        }
      }
    }
  },
  'speech-gaze': {
    valid: r => new Set(r.cells.map(c => c.ring * 36 + c.sector)).size === r.cells.length,
    construct(r, rng) {
      const used = new Set(), duplicates = []
      for (const cell of r.cells) {
        const slot = cell.ring * 36 + cell.sector
        if (used.has(slot)) duplicates.push(cell)
        used.add(slot)
      }
      if (!duplicates.length) return
      const available = Array.from({ length: 720 }, (_, i) => i).filter(i => !used.has(i))
      const selected = rng.sample(available, duplicates.length)
      duplicates.forEach((cell, i) => {
        cell.ring = Math.floor(selected[i] / 36)
        cell.sector = selected[i] % 36
      })
    }
  },
  'tax-node': {
    valid: r => r.inputKind !== 'record' || r.record !== null,
    construct(r) {
      if (!this.valid(r)) r.inputKind = 'display-proxy'
    }
  },
  'var-pixel': {
    valid: r => pixelLayers(r).every(layer => layer.every(cell => !cell.length || normalizedMass(pixelMass(cell)))),
    construct(r) {
      for (const layer of pixelLayers(r)) {
        for (const [i, cell] of layer.entries()) {
          if (!cell.length) continue
          const mass = pixelMass(cell)
          if (!normalizedMass(mass)) layer[i] = mass ? cell.map(([color, w]) => [color, w / mass]) : []
        }
      }
    }
  },
  'viscitr-hotel': {
    valid: r => r.weights.some(Boolean) && r.ratings.every((rating, i) => r.minimums[i] <= rating),
    construct(r, rng) {
      if (!r.weights.some(Boolean)) r.weights[rng.randrange(r.weights.length)] = 1
      for (const [i, rating] of r.ratings.entries()) if (r.minimums[i] > rating) r.minimums[i] = rng.uniform(0, rating)
    }
  }
}))
