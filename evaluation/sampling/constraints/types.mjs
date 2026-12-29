// typed-uniform-v1: visit fields in their source order. A skipped or extra
// random choice (including a singleton enum) would shift the entire stream.
import { isDeepStrictEqual } from 'node:util'
import { collectionBounds, relativeCaps, sum } from './bounds.mjs'
import { constructGeometry, validGeometry, nextAfter } from './geometry.mjs'

export class SizeLimit extends RangeError {}
export function resize(values, count, draw) {
  if (values.length > count) values.length = count
  while (values.length < count) values.push(draw())
}

export const compare = (a, b) => a < b ? -1 : a > b ? 1 : 0
const increasing = values => values.every((v, i) => i === 0 || values[i - 1] < v)
const ordered = values => values.every((v, i) => i === 0 || values[i - 1] <= v)
const distinct = values => new Set(values).size === values.length
const same = (a, b) => a === b || (typeof a === 'object' && isDeepStrictEqual(a, b))

export function projectKeys(records, keys) {
  return new Set(records.map(record => JSON.stringify(keys.map(key => record[key]))))
}

export function withinSums(value, bounds = []) {
  return bounds.every(bound => sum(bound.fields.map(key => value[key])) <= bound.max + 1e-12)
}

export function validFields(value, fields) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false
  for (const key of Object.keys(value)) if (!Object.hasOwn(fields, key)) return false
  for (const [key, rule] of Object.entries(fields)) {
    if (Object.hasOwn(value, key) ? !validValue(value[key], rule) : !rule.optional) return false
  }
  return true
}

function validValue(value, rule) {
  if (rule.type === 'enum') return rule.values.some(option => same(option, value))
  if (value === null && rule.nullable) return true
  switch (rule.type) {
    case 'union':
      return rule.variants.some(variant => validValue(value, variant))
    case 'tuple': {
      if (!Array.isArray(value) || value.length !== rule.items.length ||
          !value.every((v, i) => validValue(v, rule.items[i]))) return false
      if (rule.strictlyIncreasing && !increasing(value)) return false
      if (rule.nonIncreasing && !value.every((v, i) => !i || value[i - 1] >= v)) return false
      if (rule.orderedSpan) {
        const { min = 0, max = Infinity } = rule.orderedSpan
        const [start, end] = value
        if ((min > 0 && end <= start) || end < start + min || end - start > max) return false
      }
      return validGeometry(value, rule) && withinSums(value, rule.sumUpperBounds)
    }
    case 'array': {
      if (!Array.isArray(value) || value.length < rule.minItems || value.length > rule.maxItems ||
          !value.every(item => validValue(item, rule.items))) return false
      if (rule.strictlyIncreasing && !increasing(value)) return false
      if (rule.nonDecreasing && !ordered(value)) return false
      if (rule.uniqueItems && !distinct(value)) return false
      if (rule.uniqueFields?.some(key => !distinct(value.map(row => row[key])))) return false
      if (rule.uniqueBy && projectKeys(value, rule.uniqueBy).size !== value.length) return false
      const { increasingKey: key, nonOverlapping: span } = rule
      return value.every((row, i) => {
        const prev = value[i - 1]
        if (span && (!(row[span.start] < row[span.end]) ||
            (i && row[span.start] < prev[span.end] - (span.tolerance ?? 0)))) return false
        if (!i) return true
        return !(rule.distinctConsecutive && same(prev, row)) &&
          (key == null || (prev[key] < row[key] && row[key] - prev[key] >= (rule.minimumIncrease ?? 0))) &&
          !rule.orderedKeys?.some(name => prev[name] > row[name])
      })
    }
    case 'object': {
      if (!validFields(value, rule.fields)) return false
      const keys = rule.orderedKeys ?? []
      return ordered(keys.map(key => value[key]).filter(x => x !== null)) &&
        !rule.requiresNonNull?.some(({ when, field }) => value[when] && value[field] === null) &&
        collectionBounds(value, rule.fields, rule.collectionSumBounds) &&
        relativeCaps(value, rule.fields, rule.relativeCaps) &&
        !rule.positiveCollectionWhenTrue?.some(({ collection, field, flags }) =>
          value[collection] !== null && flags.some(f => value[f] === true) &&
          !value[collection].some(item => item[field] > 0)) &&
        !rule.different?.some(([a, b]) => same(value[a], value[b]))
    }
    case 'integer':
    case 'number':
      return (rule.type === 'integer' ? Number.isSafeInteger(value) : Number.isFinite(value)) &&
        rule.min <= value && value <= rule.max && !rule.excludedValues?.includes(value)
    default:
      return false
  }
}

export function strictValues(values, item, rng) {
  values.sort(compare)
  if (increasing(values)) return values
  if (item.type === 'integer') return rng.sampleRange(item.min, item.max + 1, values.length).sort(compare)
  return values.map((_, i) => item.min + (item.max - item.min) * i / (values.length - 1))
}

function orderedSpan(values, rule, rng) {
  let [start, end] = values.sort(compare)
  const { min = 0, max } = rule.orderedSpan
  const numeric = rule.items[0]
  const integer = numeric.type === 'integer'
  const lowerBound = () => integer ? Math.max(start + 1, Math.ceil(start + min)) :
    Math.max(nextAfter(start, Infinity), start + min)
  if (min > 0 && (end <= start || end < start + min)) {
    if (lowerBound() > numeric.max) start = numeric.min
    end = lowerBound()
  }
  if (max != null && end - start > max) {
    if (integer) end = rng.randint(Math.max(Math.ceil(start + min), start + Number(min > 0)), Math.floor(start + max))
    else end = rng.uniform(min > 0 ? lowerBound() : start, start + max)
  }
  return [start, end]
}

function tuple(rule, rng, draw) {
  let result = []
  for (const [i, item] of rule.items.entries()) {
    let limit = item.max
    for (const { fields, max } of rule.sumUpperBounds ?? []) {
      if (!fields.includes(i)) continue
      // Reserve each later field's minimum before drawing this field.
      const others = fields.filter(k => k !== i).map(k => k < i ? result[k] : rule.items[k].min)
      limit = Math.min(limit, max - sum(others))
    }
    if (limit === item.max) result.push(draw(item))
    else {
      if (item.type === 'integer') limit = Math.floor(limit)
      result.push(draw({ ...item, max: Math.max(item.min, limit) }))
    }
  }
  if (rule.strictlyIncreasing) result = strictValues(result, rule.items[0], rng)
  if (rule.nonIncreasing) result.sort((a, b) => compare(b, a))
  if (rule.orderedSpan) result = orderedSpan(result, rule, rng)
  return constructGeometry(result, rule)
}

function arrayItems(rule, count, rng, draw) {
  const item = rule.items
  if (rule.uniqueItems) {
    return rng.sample(item.values, count).map(v => draw({ ...item, values: [v] }))
  }
  const keys = new Set([...(rule.sampleWithoutReplacement ? rule.uniqueBy : []), ...(rule.uniqueFields ?? [])])
  if (!keys.size) return Array.from({ length: count }, () => draw(item))
  const columns = [...keys].map(k => [k, rng.sample(item.fields[k].values, count)])
  return Array.from({ length: count }, (_, i) => {
    const fields = { ...item.fields }
    for (const [key, values] of columns) fields[key] = { ...fields[key], values: [values[i]] }
    return draw({ ...item, fields })
  })
}

function array(rule, rng, draw, budget) {
  const count = rng.randint(rule.minItems, rule.maxItems)
  if (count > budget.left) throw new SizeLimit()
  const values = arrayItems(rule, count, rng, draw)
  if (rule.nonOverlapping) {
    const { start, end } = rule.nonOverlapping
    const cuts = strictValues(values.flatMap(v => [v[start], v[end]]), rule.items.fields[start], rng)
    for (const [i, item] of values.entries()) {
      item[start] = cuts[2 * i]
      item[end] = cuts[2 * i + 1]
    }
  }
  if (rule.strictlyIncreasing) return strictValues(values, rule.items, rng)
  if (rule.nonDecreasing) return values.sort(compare)
  const key = rule.increasingKey
  if (key != null) values.sort((a, b) => compare(a[key], b[key]))
  for (const name of rule.orderedKeys ?? []) {
    const sorted = values.map(item => item[name]).sort(compare)
    values.forEach((item, i) => { item[name] = sorted[i] })
  }
  return values
}

export function drawFields(fields, draw) {
  return Object.fromEntries(Object.entries(fields).map(([key, rule]) => [key, draw(rule)]))
}

function object(rule, rng, draw) {
  const value = drawFields(rule.fields, draw)
  for (const { field, when } of rule.requiresNonNull ?? []) {
    if (value[when] && value[field] === null) value[field] = draw({ ...rule.fields[field], nullable: false })
  }
  if (rule.orderedKeys) {
    const names = rule.orderedKeys.filter(key => value[key] !== null)
    const sorted = names.map(name => value[name]).sort(compare)
    names.forEach((name, i) => { value[name] = sorted[i] })
  }
  relativeCaps(value, rule.fields, rule.relativeCaps, rng)
  collectionBounds(value, rule.fields, rule.collectionSumBounds, rng)
  return value
}

export function valueDrawer(rng, budget) {
  return function draw(rule) {
    if (budget.left < 1) throw new SizeLimit()
    budget.left--
    if (rule.nullable && rng.randrange(5) === 0) return null
    switch (rule.type) {
      case 'enum': return rng.choice(rule.values)
      case 'union': return draw(rng.choice(rule.variants))
      case 'object': return object(rule, rng, draw)
      case 'tuple': return tuple(rule, rng, draw)
      case 'array': return array(rule, rng, draw, budget)
      case 'integer': return rng.randint(rule.min, rule.max)
      case 'number': return rng.uniform(rule.min, rule.max)
      default: throw new TypeError('Unknown field type: ' + rule.type)
    }
  }
}
