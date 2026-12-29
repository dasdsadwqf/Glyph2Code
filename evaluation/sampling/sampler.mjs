// Independent, unordered access to the constrained Monte Carlo stream.
// No dependency on the task manifest, installed packs, or a browser.
import { createHash } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import { Random } from './random.mjs'
import { legalDraw, validDomainRecord } from './constraints/domain.mjs'

export { validDomainRecord }

function validate(policy) {
  if (policy.method !== 'constrained-monte-carlo' || policy.fieldLaw !== 'typed-uniform-v1') {
    throw new Error('Unsupported sampling method or field law')
  }
  if (policy.scheduledCases !== false || policy.allowRepetition !== true) {
    throw new Error('Independent random draws require unscheduled cases with replacement')
  }
  if (typeof policy.excludePublic !== 'boolean' || !Number.isSafeInteger(policy.seed)) {
    throw new TypeError('Invalid exclusion policy or seed')
  }
  for (const key of ['samples', 'maxAttempts']) {
    if (!Number.isSafeInteger(policy[key]) || policy[key] <= 0) throw new RangeError('Invalid ' + key)
  }
}

function ascii(text) {
  return text.replace(/[^\x00-\x7e]/g, c => '\\u' + c.charCodeAt(0).toString(16).padStart(4, '0'))
}

function draw(name, domain, excluded, index, policy) {
  for (let attempt = 0; attempt < policy.maxAttempts; attempt++) {
    const token = ascii(JSON.stringify([policy.stream, policy.seed, name, index, attempt]))
    const seed = createHash('sha256').update(token).digest()
    const record = legalDraw(domain, new Random(seed))
    if (!excluded.some(value => isDeepStrictEqual(value, record))) return record
  }
  throw new Error(name + ' exhausted the non-public draw budget')
}

export function sample(design, policy, indices) {
  validate(policy)
  const domain = { ...design.domain }
  delete domain.samplingCases
  const excluded = policy.excludePublic ? [design.published_record, ...(design.extraPublic ?? [])] : []
  const rows = []
  for (const index of indices ?? Array(policy.samples).keys()) {
    if (!Number.isSafeInteger(index) || index < 0 || index >= policy.samples) {
      throw new RangeError('Draw outside configured range')
    }
    rows.push(draw(design.design, domain, excluded, index, policy))
  }
  return rows
}

// The ordered hashes and input files use two encodings of the same records.
// Both preserve Python's shortest float spelling, including the decimal point
// for integral floating values and the exponent threshold at 10^-4.
function numberText(value, floating) {
  if (!Number.isFinite(value)) throw new TypeError('Non-finite value in sampled record')
  if (Object.is(value, -0)) return '-0.0'
  const magnitude = Math.abs(value)
  if ((magnitude > 0 && magnitude < 1e-4) || magnitude >= 1e16) {
    return value.toExponential().replace(/e([+-])(\d)$/, (_, sign, digit) => 'e' + sign + '0' + digit)
  }
  return floating && Number.isInteger(value) ? value + '.0' : String(value)
}

function encode(value, rule, canonical) {
  if (typeof value === 'number') return numberText(value, rule?.type === 'number')
  if (value === null || typeof value !== 'object') return JSON.stringify(value)
  if (Array.isArray(value)) {
    const tuple = rule?.type === 'tuple'
    return '[' + value.map((v, i) => encode(v, tuple ? rule.items[i] : rule?.items, canonical)).join(',') + ']'
  }
  const keys = Object.keys(value)
  if (canonical) keys.sort()
  return '{' + keys.map(k => JSON.stringify(k) + ':' + encode(value[k], rule?.fields?.[k], canonical)).join(',') + '}'
}

function outputSchema(domain) {
  // The finger constructor explicitly assigns integer slots and boundary
  // offsets in otherwise continuous fields. The middle offsets are floats.
  if (domain.referenceGuard !== 'finger-linear') return domain.fields
  const fields = structuredClone(domain.fields)
  fields.positions.items.type = 'integer'
  fields.branches.items.fields.density.items.fields.offset.type = 'integer'
  return fields
}

export function serialize(design, rows, { publicValue, canonical = false } = {}) {
  let fields = outputSchema(design.domain)
  if (publicValue && design.nested) {
    const adapted = publicValue(true, fields)
    fields = { record: adapted.record, context: { fields: adapted.context } }
  }
  const text = '[' + rows.map(row => {
    const value = publicValue ? publicValue(design.nested, row) : row
    return encode(value, { fields }, canonical)
  }).join(',') + ']'
  return canonical ? ascii(text) : text
}
