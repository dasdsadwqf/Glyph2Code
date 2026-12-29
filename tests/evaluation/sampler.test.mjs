import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { Random } from '../../evaluation/sampling/random.mjs'
import { domain, sampling, drawChecks } from '../../evaluation/protocol.mjs'
import { sample, serialize, validDomainRecord } from '../../evaluation/sampling/sampler.mjs'

test('MT19937 integer seeding, bit rejection, pool and sparse samples match the original stream', () => {
  const rng = new Random((1n << 130n) + 15n)
  assert.equal(rng.random(), 0.6878889591249198)
  assert.equal(rng.randrange(2), 0)
  assert.equal(rng.randint(-30, 60), -12)
  assert.deepEqual(rng.sample([...'ABCDE'], 3), ['D', 'B', 'C'])
  assert.deepEqual(rng.sampleRange(0, 1000, 10), [473, 76, 833, 201, 450, 322, 138, 336, 637, 926])
  assert.equal(new Random(0).random(), 0.8444218515250481)
  assert.equal(new Random(-1).random(), new Random(1).random())
  assert.throws(() => rng.sample([1], 2))
})

test('seed, subset order, repeated indices and changing the sample count are independent', () => {
  const design = domain('C')
  const rows = sample(design, { ...sampling, samples: 3 })
  assert.equal(rows[0].speed, 0.37051084774933174)
  assert.deepEqual(rows, sample(design, { ...sampling, samples: 4 }).slice(0, 3))
  assert.deepEqual(sample(design, sampling, [2, 2, 0, 1]), [rows[2], rows[2], rows[0], rows[1]])
  assert.deepEqual(sample(design, { ...sampling, seed: 42 }, [17]), [{
    weekdayReach: 0.9824953726079405, weekendReach: 0.2890814204178159,
    speed: 0.45448202288005424, relativeCost: 0.0016586020608778673
  }])
})

const binary = {
  design: 'binary', domain: { fields: { x: { type: 'integer', min: 0, max: 1 } } },
  published_record: { x: 0 }, extraPublic: []
}

test('remove scheduled cases, exclude all public records and keep natural repetitions', () => {
  const policy = { ...sampling, samples: 3 }
  const domain = { ...binary.domain, samplingCases: [{ x: { type: 'enum', values: [0] } }] }
  const design = { ...binary, domain }
  assert.deepEqual(sample(design, policy), [{ x: 1 }, { x: 1 }, { x: 1 }])
  const excluded = { ...design, extraPublic: [{ x: 1 }] }
  assert.throws(() => sample(excluded, policy), /exhausted/)
  assert.equal(sample(excluded, { ...policy, excludePublic: false }).length, 3)
  assert.equal(design.domain.samplingCases.length, 1)
})

test('reject invalid indices, unsupported policies, unknown guards and over-budget records', () => {
  for (const index of [-1, 0.5, sampling.samples, true, '1']) {
    assert.throws(() => sample(binary, sampling, [index]), /outside/)
  }
  for (const change of [{ method: 'unknown' }, { fieldLaw: 'other' }, { scheduledCases: true },
    { seed: true }, { excludePublic: 0 }, { maxAttempts: 0 }, { samples: -1 }, { allowRepetition: false }]) {
    assert.throws(() => sample(binary, { ...sampling, ...change }))
  }
  for (const referenceGuard of ['missing', 'toString', null]) {
    const domain = { ...binary.domain, referenceGuard }
    assert.throws(() => sample({ ...binary, domain }, sampling, [0]), /Unknown reference guard/)
  }
  const huge = { type: 'array', minItems: 65536, maxItems: 65536, items: binary.domain.fields.x }
  assert.throws(() => sample({ ...binary, domain: { fields: { x: huge } } }, sampling, [0]), /budget/)
})

test('the archive distinguishes numeric field types, exponent widths and Unicode escapes', () => {
  const design = { domain: { fields: { x: { type: 'number' }, y: { type: 'integer' } } } }
  const values = [{ y: 1, x: 1, label: 'é' }, { x: 0.00001 }, { x: -0 }]
  assert.equal(serialize(design, values), '[{"y":1,"x":1.0,"label":"é"},{"x":1e-05},{"x":-0.0}]')
  assert.equal(serialize(design, values, { canonical: true }),
    '[{"label":"\\u00e9","x":1.0,"y":1},{"x":1e-05},{"x":-0.0}]')
  assert.throws(() => serialize(design, [{ x: NaN }]))
})

test('pre-adaptation hashes cover public retries, normalization, geometry, and nested options', () => {
  for (const name of ['C', 'copycat-call', 'prediction-rings', 'finger-voronoi', 'var-pixel']) {
    const design = domain(name)
    const raw = serialize(design, sample(design, sampling), { canonical: true })
    assert.equal(createHash('sha256').update(raw).digest('hex'), drawChecks()[name].sha256, name)
  }
})

test('a separate study can enable guards outside the frozen task selection', () => {
  const fields = {
    shared: { type: 'enum', values: [true] },
    sourceLength: { type: 'integer', min: 0, max: 100 },
    targetLength: { type: 'integer', min: 0, max: 100 }
  }
  const domain = { referenceGuard: 'diffline-rectangular', fields }
  const design = { design: 'independent', domain, published_record: null }
  const rows = sample(design, { ...sampling, seed: -12 }, [10, 1, 2])
  assert.equal(rows.length, 3)
  for (const row of rows) {
    assert.equal(row.sourceLength, row.targetLength)
    assert.equal(validDomainRecord(row, domain), true)
    assert.equal(validDomainRecord({ ...row, targetLength: (row.sourceLength + 1) % 101 }, domain), false)
  }
})

test('vector projection and magnitude limits retain the original binary64 normalization', () => {
  const vector = { type: 'tuple', items: Array(5).fill({ type: 'number', min: -1, max: 1 }) }
  const domain = {
    fields: { x: vector, y: vector, v: { ...vector, maxMagnitude: 0.2 } },
    orthonormalPairs: [['x', 'y']]
  }
  const [row] = sample({ design: 'unit-vector', domain }, sampling, [1])
  assert.equal(row.x[0], -0.046952575905931285)
  assert.equal(row.y[1], 0.17526692927944942)
  assert.equal(row.v[3], -0.1791955497390276)
})
