import { isDeepStrictEqual } from 'node:util'
import { at, collectionBounds, relativeCaps, intersectionBounds } from './bounds.mjs'
import { orthonormal } from './geometry.mjs'
import { drawFields, projectKeys, SizeLimit, validFields, valueDrawer, withinSums } from './types.mjs'
import { guards } from './guards.mjs'
import { generateStage, validStage } from './stage.mjs'

const MAX_VALUES = 65_536

function relativeMaximum(record, { relativeTo, exception = [], divisor }) {
  const value = record[relativeTo]
  return Math.abs(value) / (value === exception[0] ? exception[1] : divisor)
}

function matchingArray(domain, match) {
  if (!Array.isArray(match.target) || !match.target.length) throw new TypeError('Expected a target path')
  let rule = domain
  for (const field of match.target) {
    rule = rule.fields?.[field]
    if (!rule || rule.optional || rule.nullable) throw new Error('Expected a path of required fields')
  }
  if (rule.type !== 'array' || !isDeepStrictEqual(rule.uniqueBy, match.keys)) {
    throw new Error('Matched arrays must be unique by the declared keys')
  }
  return rule.items
}

function subsetKeys(record, rules = [], rng) {
  for (const { source, target, key } of rules) {
    if (record[source] === null || !record[target]?.length) continue
    const values = new Set(record[source].map(item => item[key]))
    if (rng) {
      const count = record[target].length
      if (count <= values.size) record[target] = rng.sample([...values], count)
    } else if (record[target].some(value => !values.has(value))) return false
  }
  return true
}

export function validDomainRecord(record, domain) {
  const guard = guards.get(domain.referenceGuard)
  if ('referenceGuard' in domain && !guard) return false
  if (record === null) return domain.nullableRecord === true
  if (!validFields(record, domain.fields)) return false
  const graph = domain.simpleGraphEdgeLimit
  if (graph && record[graph.edges] !== null) {
    const nodes = record[graph.nodes] ?? graph.fallbackNodes
    if (record[graph.edges] > nodes * (nodes - 1) / 2) return false
  }
  if (domain.absUpperBounds?.some(b => record[b.field] > relativeMaximum(record, b) + 1e-12)) return false
  if (domain.orderedPairs?.some(([a, b]) => record[a] !== null && record[b] !== null && record[a] > record[b])) return false
  if (domain.equalLengths?.some(([a, b]) => record[a].length !== record[b].length)) return false
  if (domain.nullWhen?.some(({ field, when, equals }) => record[when] === equals && record[field] !== null)) return false
  if (!withinSums(record, domain.sumUpperBounds)) return false
  for (const { source, target, keys } of domain.matchingKeys ?? []) {
    if (!isDeepStrictEqual(projectKeys(at(record, source), keys), projectKeys(at(record, target), keys))) return false
  }
  return collectionBounds(record, domain.fields, domain.collectionSumBounds) &&
    relativeCaps(record, domain.fields, domain.relativeCaps) &&
    intersectionBounds(record, domain.intersectionBounds) &&
    subsetKeys(record, domain.subsetOfKeys) &&
    orthonormal(record, domain.orthonormalPairs) &&
    (!guard || guard.valid(record)) && (!domain.construction || validStage(record))
}

// A legal-domain retry consumes more of the same stream. Only a public
// collision advances the outer attempt and re-seeds the generator.
export function legalDraw(domain, rng) {
  const guard = guards.get(domain.referenceGuard)
  if ('referenceGuard' in domain && !guard) throw new Error('Unknown reference guard')
  const targets = (domain.matchingKeys ?? []).map(match => [match, matchingArray(domain, match)])
  let remaining = 1_000_000, oversized = 0
  for (let i = 0; i < 1024 && remaining > 0; i++) {
    const allowance = Math.min(remaining, MAX_VALUES)
    const budget = { left: allowance }
    const draw = valueDrawer(rng, budget)
    let record
    try {
      record = domain.construction ? generateStage(domain, rng, draw) : drawFields(domain.fields, draw)
      for (const [{ target, source, keys }, item] of targets) {
        const parent = at(record, target.slice(0, -1))
        parent[target.at(-1)] = at(record, source).map(row => ({
          ...draw(item), ...Object.fromEntries(keys.map(k => [k, row[k]]))
        }))
      }
    } catch (error) {
      if (!(error instanceof SizeLimit)) throw error
      oversized++
      continue
    } finally {
      remaining -= allowance - budget.left
    }
    for (const bound of domain.absUpperBounds ?? []) {
      record[bound.field] = Math.min(record[bound.field], relativeMaximum(record, bound))
    }
    collectionBounds(record, domain.fields, domain.collectionSumBounds, rng)
    relativeCaps(record, domain.fields, domain.relativeCaps, rng)
    intersectionBounds(record, domain.intersectionBounds, rng)
    subsetKeys(record, domain.subsetOfKeys, rng)
    orthonormal(record, domain.orthonormalPairs, true)
    guard?.construct?.(record, rng)
    if (validDomainRecord(record, domain)) return record
  }
  const detail = oversized ? '; ' + oversized + ' draws exceeded the materialization budget' : ''
  throw new Error('Sampled only 0 distinct legal records; requested 1' + detail)
}
