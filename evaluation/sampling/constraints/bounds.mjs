// The generators repair over-limit groups in draw order (or shuffled slot
// order when the cap is shared). Validation still runs on the entire record.
export const sum = values => values.reduce((total, x) => total + x, 0)
export const at = (value, path) => path.reduce((v, key) => v?.[key] ?? null, value)

function bounded(rule, upper, rng) {
  return rule.type === 'integer' ? rng.randint(rule.min, Math.floor(upper)) : rng.uniform(rule.min, upper)
}

export function collectionBounds(record, fields, bounds = [], rng) {
  for (const bound of bounds) {
    const { collection, field, maxFrom, tolerance = 0 } = bound
    const limit = bound.max ?? record[maxFrom]
    const values = record[collection]
    if (limit == null || !values?.length) continue
    const slots = values.map((_, i) => i).filter(i => values[i][field] !== null)
    const total = sum(slots.map(i => values[i][field]))
    if (total <= limit + (rng ? 0 : tolerance)) continue
    if (!rng) return false
    const schema = fields[collection]
    const rule = i => (schema.type === 'array' ? schema.items : schema.items[i]).fields[field]
    let remaining = limit - sum(slots.map(i => rule(i).min))
    if (remaining < 0) continue
    rng.shuffle(slots)
    for (const i of slots) {
      const item = rule(i)
      const value = bounded(item, Math.min(item.max, item.min + remaining), rng)
      values[i][field] = value
      remaining = Math.max(0, remaining - (value - item.min))
    }
  }
  return true
}

// Follow wildcard paths across objects, arrays and tuples, retaining the
// parent container and schema so a repair can write each leaf in place.
function slots(value, rule, [key, ...rest]) {
  if (!value || typeof value !== 'object') return []
  const keys = key === '*' ? Object.keys(value) : [key]
  const result = []
  for (const name of keys) {
    if (!Object.hasOwn(value, name)) continue
    const item = rule.fields ? rule.fields[name] : rule.type === 'array' ? rule.items : rule.items[name]
    if (rest.length) result.push(...slots(value[name], item, rest))
    else result.push({ value, name, item })
  }
  return result
}

export function relativeCaps(record, fields, caps = [], rng) {
  for (const cap of caps) {
    if (cap.when && at(record, cap.when.path) !== cap.when.equals) continue
    const limit = cap.max ?? at(record, cap.maxFrom)
    if (limit === null) continue
    const all = cap.paths.flatMap(path => slots(record, { fields }, path))
    const known = all.filter(({ value, name }) => value[name] !== null)
    if (cap.skipUnknown && known.length !== all.length) continue
    if (limit === 0 && cap.zeroExact) {
      for (const { value, name, item } of all) {
        if (!rng && value[name] !== 0) return false
        if (rng && item.min === 0) value[name] = 0
      }
      continue
    }
    const values = known.map(({ value, name }) => value[name])
    if (cap.sum ? sum(values) <= limit : values.every(x => x <= limit)) continue
    if (!rng) return false
    let remaining = limit
    if (cap.sum) {
      rng.shuffle(known)
      remaining -= sum(known.map(slot => slot.item.min))
    }
    for (const { value, name, item } of known) {
      const upper = Math.min(item.max, cap.sum ? item.min + remaining : limit)
      if (upper < item.min || (!cap.sum && value[name] <= upper)) continue
      value[name] = bounded(item, upper, rng)
      if (cap.sum) remaining = Math.max(0, remaining - (value[name] - item.min))
    }
  }
  return true
}

export function intersectionBounds(record, rule, rng) {
  if (!rule) return true
  const members = record[rule.members]
  const { groupSizes: sizes, counts } = record[rule.joint]
  const population = record[rule.population]
  if (rng && intersectionBounds(record, rule)) return true
  if (!rng && (population < Math.max(...sizes) || sum(counts) > population)) return false
  for (const member of members) {
    for (const [i, size] of sizes.entries()) {
      if (!rng && member.groupSizes[i] !== size) return false
      if (member.counts[i] > size) {
        if (!rng) return false
        member.counts[i] = rng.randint(0, size)
      }
    }
  }
  const bounds = sizes.map((size, i) => {
    if (!members.length) return [0, size]
    const values = members.map(member => member.counts[i])
    return [Math.max(0, sum(values) - (values.length - 1) * size), Math.min(...values)]
  })
  if (!rng) return bounds.every(([lo, hi], i) => lo <= counts[i] && counts[i] <= hi)
  if (sum(bounds.map(([lo]) => lo)) > population) return false
  const first = rng.randrange(2), second = 1 - first
  const [lo1, hi1] = bounds[first], [lo2, hi2] = bounds[second]
  counts[first] = rng.randint(lo1, Math.min(hi1, population - lo2))
  counts[second] = rng.randint(lo2, Math.min(hi2, population - counts[first]))
  return true
}
