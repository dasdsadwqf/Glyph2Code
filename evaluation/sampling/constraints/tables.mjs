// Linked table endpoints and axis-aligned profile attributes.
import { resize } from './types.mjs'

const byID = rows => new Map(rows.map(row => [row.id, row]))

function endpoint(table, point, level, source) {
  const [x, y, width, height] = table.box
  const side = source ? x + width : x
  if (level === 'table') return [side, y + height / 2]
  if (level === 'row') return [side, y + (table.rows.indexOf(point.row) + 0.5) * height / table.rows.length]
  return [x + (table.columns.indexOf(point.column) + 0.5) * width / table.columns.length, y]
}

const hypnos = {
  valid(r) {
    const tables = byID(r.tables)
    for (const t of tables.values()) {
      if (t.rows.length !== t.cells.length || t.columns.length !== t.columnState.length ||
          t.cells.some(row => row.length !== t.columns.length)) return false
    }
    const boxes = [...tables.values()].map(t => t.box)
    const split = (Math.min(...boxes.map(b => b[0] + b[2])) + Math.max(...boxes.map(b => b[0]))) / 2
    for (const { from, to, level } of r.links) {
      if ((!from && !to) || (level === 'column' && (!from || !to))) return false
      for (const point of [from, to]) {
        if (!point) continue
        const table = tables.get(point.table)
        if (!table || (level !== 'table' && !table[level + 's'].includes(point[level]))) return false
      }
      if (level === 'column') continue
      const left = from && endpoint(tables.get(from.table), from, level, true)
      const right = to && endpoint(tables.get(to.table), to, level, false)
      const gap = (right?.[0] ?? split) - (left?.[0] ?? split)
      if (gap === 0 && (!left || !right || left[1] === right[1])) return false
      if (level === 'table' && gap <= 32) return false
    }
    return true
  },
  construct(r, rng) {
    const tables = byID(r.tables)
    for (const t of tables.values()) {
      resize(t.cells, t.rows.length, () => [])
      for (const row of t.cells) resize(row, t.columns.length, () => rng.choice(['a', 'b', 'c', 'd', null]))
      resize(t.columnState, t.columns.length, () => rng.choice(['normal', 'placeholder', 'deleted']))
    }
    for (const link of r.links) {
      const { level } = link
      if (!link.from && (level === 'column' || !link.to)) link.from = { table: 't0' }
      if (!link.to && level === 'column') link.to = { table: 't1' }
      if (level === 'table') continue
      for (const point of [link.from, link.to]) {
        if (!point) continue
        const choices = tables.get(point.table)[level + 's']
        if (!choices.includes(point[level])) point[level] = rng.choice(choices)
      }
    }
  }
}

const fits = (value, [lo, hi]) => value === null || (lo <= value && value <= hi)

function axisValues(values, axes, ranks, rng) {
  for (const [name, value] of Object.entries(values)) {
    const bounds = (ranks ? axes[name].rankRadius : axes[name]).domain
    if (!fits(value, bounds)) {
      if (!rng) return false
      values[name] = rng.uniform(Math.max(0, bounds[0]), Math.min(10, bounds[1]))
    }
  }
  return true
}

const profiles = r => [...(r.record ? [r.record] : []), ...(r.options.skylineProfiles ?? [])]

const radar = {
  valid(r) {
    const { options } = r
    const axes = options.axesById
    for (const axis of Object.values(axes)) {
      const bins = axis.flow.binEdges
      if (axis.domain.length !== 2 || axis.domain[0] !== bins[0] || axis.domain[1] !== bins.at(-1) ||
          bins.some((v, i) => i && bins[i - 1] >= v)) return false
    }
    const flow = options.flowRecords ?? []
    if (byID(flow).size !== flow.length || flow.some(row => !axisValues(row.attrsByAxis, axes, false))) return false
    const rows = profiles(r)
    const ids = byID(rows)
    if (ids.size !== rows.length) return false
    for (const row of rows) {
      const { score, id } = row
      if (!Object.hasOwn(options.profileColorsById, id)) return false
      if (score !== null && (!Number.isInteger(score) || score < 0 || !fits(score, options.scoreRadius.domain))) return false
      if (!axisValues(row.attrsByAxis, axes, false) || !axisValues(row.ranksByAxis, axes, true)) return false
    }
    if (r.variant === 'exclusive-popup') {
      for (const id of options.exclusiveIds ?? []) {
        const row = options.recordById[id]
        if (ids.has(id) || (row && (row.id !== id || !axisValues(row.attrsByAxis, axes, false)))) return false
      }
    }
    return true
  },
  construct(r, rng) {
    const { options } = r
    const axes = options.axesById
    for (const axis of Object.values(axes)) {
      const bins = axis.flow.binEdges
      axis.domain = [bins[0], bins.at(-1)]
    }
    const alternatives = options.skylineProfiles
    if (alternatives?.length) {
      const available = Object.keys(options.profileColorsById).filter(key => key !== r.record?.id)
      const ids = rng.sample(available, Math.min(available.length, alternatives.length))
      options.skylineProfiles = ids.map((id, i) => ({ ...alternatives[i], id }))
    }
    const [low, high] = options.scoreRadius.domain
    for (const row of profiles(r)) {
      axisValues(row.attrsByAxis, axes, false, rng)
      axisValues(row.ranksByAxis, axes, true, rng)
      if (!fits(row.score, options.scoreRadius.domain)) {
        row.score = rng.randint(Math.max(0, Math.ceil(low)), Math.min(20, Math.floor(high)))
      }
    }
    for (const row of options.flowRecords ?? []) axisValues(row.attrsByAxis, axes, false, rng)
    for (const [id, row] of Object.entries(options.recordById)) {
      row.id = id
      axisValues(row.attrsByAxis, axes, false, rng)
    }
  }
}

export const tables = { hypnos, 'skylens-comparison-radar': radar }
