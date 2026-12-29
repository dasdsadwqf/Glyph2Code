import { sum } from './bounds.mjs'
import { compare } from './types.mjs'

export function distribution(values) {
  const total = sum(values)
  if (Math.abs(total - 1) <= 1e-12) return values
  return values.map(v => total ? v / total : 1 / values.length)
}

function stage(columns, total) {
  return {
    valid: ({ sectors }) => columns.every(key => Math.abs(sum(sectors.map(s => s[key])) - total) <= 1e-6),
    construct({ sectors }) {
      for (const key of columns) {
        const weights = distribution(sectors.map(s => s[key] / total))
        sectors.forEach((sector, i) => { sector[key] = total * weights[i] })
      }
    }
  }
}

function ranked(group, order) {
  const precedence = new Map(order.map((event, i) => [event, i]))
  return group.map(row => row.probabilities.toSorted((a, b) =>
    b.probability - a.probability || precedence.get(a.event) - precedence.get(b.event)))
}

function comparePaths(a, b) {
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    if (a[i] !== b[i]) return compare(a[i], b[i])
  }
  return a.length - b.length
}

// A prefix remains visible only if every additional level meets the
// threshold averaged over rows having that same prefix.
function prefixes(rows, options) {
  const paths = new Map()
  for (const row of rows) {
    const path = []
    for (let i = 0; i <= options.maxAlternativeLevels; i++) {
      path.push(row[i].event)
      if (i) {
        const matches = rows.filter(other => path.every((event, j) => other[j].event === event))
        if (sum(matches.map(other => other[i].probability)) / matches.length < options.probabilityThreshold) break
      }
      paths.set(JSON.stringify(path), [...path])
    }
  }
  return [...paths.values()].sort(comparePaths)
}

const prediction = {
  valid({ record: { records }, options }) {
    const path = options.selectedPath
    if (!records?.length) return !path?.length
    const rows = ranked(records.toSorted((a, b) => compare(a.id, b.id)), options.categoryOrder)
    return rows.every(row => Math.abs(sum(row.map(item => item.probability)) - 1) <= 1e-8 &&
      row[0].event === rows[0][0].event) &&
      (!path?.length || prefixes(rows, options).some(p => comparePaths(p, path) === 0))
  },
  construct({ record: { records }, options }, rng) {
    if (!records?.length) {
      options.selectedPath = []
      return
    }
    const winner = rng.randrange(options.categoryOrder.length)
    for (const { probabilities } of records) {
      const values = distribution(probabilities.map(item => item.probability))
      const top = values.indexOf(Math.max(...values))
      const best = values[top]
      values[top] = values[winner]
      values[winner] = best
      probabilities.forEach((item, i) => { item.probability = values[i] })
    }
    if (options.selectedPath?.length) {
      options.selectedPath = rng.choice(prefixes(ranked(records, options.categoryOrder), options))
    }
  }
}

export const distributions = {
  'prediction-rings': prediction,
  'staging-comparison': stage(['clinical', 'estimated'], 1),
  'staging-prediction': stage(['percent'], 100),
  'staging-observation': {
    valid: r => r.sectors.filter(s => s.percent === 100).length === 1,
    construct(r, rng) {
      if (this.valid(r)) return
      const index = rng.randrange(r.sectors.length)
      r.sectors.forEach((sector, i) => { sector.percent = i === index ? 100 : 0 })
    }
  },
  'electronic-transition-lod': {
    valid: r => (r.record.transferMatrices ?? []).every(m => Math.abs(sum(m.flat()) - 1) <= 1e-8),
    construct(r) {
      for (const matrix of r.record.transferMatrices ?? []) {
        const values = distribution(matrix.flat())
        matrix.forEach((_, i) => { matrix[i] = values.slice(i * 3, (i + 1) * 3) })
      }
    }
  }
}
