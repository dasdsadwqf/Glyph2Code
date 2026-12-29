import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync, readFileSync} from 'node:fs'
import {join} from 'node:path'

const historical = join(import.meta.dirname, '../../experiments/data')
const english = process.env.GLYPH_ENGLISH_DATA ?? join(import.meta.dirname, '../../experiments/results/english')
const oracle = process.env.GLYPH_ENGLISH_ORACLE ?? join(english,'expected')
const pack = {skip: !existsSync(join(historical,'measurements.npz')) && 'Run npm run setup -- historical'}

test('PCG64 and all 10,000 publication resamples match NumPy 2.2.6', async () => {
  const {pcg64, publicationCounts} = await import('../../experiments/analysis/bootstrap.mjs')
  const next = pcg64(0)
  assert.deepEqual([next(),next(),next()], [11749869230777074271n,4976686463289251617n,755828109848996024n])
  const counts = publicationCounts()
  assert.equal(counts.length, 10000*317)
  // SHA-256 over np.random.default_rng(18536).multinomial(317, np.full(317,1/317),10000).astype('u1')
  assert.equal(createHash('sha256').update(counts).digest('hex'),
    '882299ae167bfc63d099b3638f0bfef483fe6d998038b632cc98789cb2d75265')
})

test('task aggregation includes failures and supports the arithmetic sensitivity check', async () => {
  const {score} = await import('../../experiments/analysis/archive.mjs')
  assert.equal(score(new Float64Array(128)),0)
  assert.equal(score(new Float64Array(128).fill(1)),1)
  const v = new Float64Array(128).fill(1,0,29)
  assert.equal(score(v).toFixed(4),'0.8146')
  assert.equal(score(v,0),29/128)
  assert.throws(()=>score([0,NaN]))
  assert.throws(()=>score([]))
})

test('only the two published NPZ snapshots are accepted', async () => {
  const {readMeasurements} = await import('../../experiments/analysis/archive.mjs')
  assert.throws(()=>readMeasurements(Buffer.from('not a results pack')), /digest/i)
})

test('task order, publication coverage and per-task draw counts are checked', pack, async () => {
  const {readMeasurements,verifyManifest} = await import('../../experiments/analysis/archive.mjs')
  const d=readMeasurements(readFileSync(join(historical,'measurements.npz')))
  assert.doesNotThrow(()=>verifyManifest(d))
  assert.throws(()=>verifyManifest({...d,task:d.task.toReversed()}))
  assert.throws(()=>verifyManifest({...d,groups:d.groups.map(g=>g===316?0:g)}))
  assert.throws(()=>verifyManifest({...d,distinct:d.distinct.toReversed()}))
})

test('a separately supplied archive leaves the installed results directory alone', async () => {
  const {options} = await import('../../experiments/analysis/archive.mjs')
  const custom=options(['--data','another-pack'])
  assert.notEqual(custom.output,options([]).output)
  assert.throws(()=>options(['--data',historical,'--output',historical]),/separate output/)
})

test('confidence paths use a pilot and reject malformed losses', async () => {
  const {confidencePath} = await import('../../experiments/analysis/check_sampling.mjs')
  assert.throws(()=>confidencePath([0,1.1]))
  const zero = confidencePath(new Float64Array(128))
  assert.equal(zero.bounds()[1].toFixed(4),'0.5714')
  assert.equal(zero.candidate(128),false)
  const one = confidencePath(new Float64Array(128).fill(1))
  assert.equal(one.adaptive,false)
  assert.equal(one.candidate(32),false)
  assert.equal(one.candidate(128),true)
  assert.throws(()=>one.candidate(129))
  assert.deepEqual(confidencePath([1,0]).bounds(),[0,1])
})

test('historical tables reproduce every archived field', pack, async () => {
  const {reproduce} = await import('../../experiments/reproduce.mjs')
  const files = reproduce(historical)
  assert.equal(files['bars.tex'].trim().split('\n').length,28)
  const expected = JSON.parse(readFileSync(join(import.meta.dirname,'../../experiments/results/historical/results.json')))
  compare(JSON.parse(files['results.json']),expected)
})

test('historical bounds match all archived confidence intervals', {
  skip: !process.env.GLYPH_STATS_FULL || pack.skip
}, async () => {
  const {checkSampling} = await import('../../experiments/analysis/check_sampling.mjs')
  const {details,drift} = checkSampling(historical)
  assert.ok(drift<1e-10)
  assert.equal(details.final,4767)
  assert.equal(details.complete_final,1978)
})

test('English precision checks match the published diagnostic', {
  skip: !english || !oracle
}, async () => {
  const {checkSampling} = await import('../../experiments/analysis/check_sampling.mjs')
  compare(checkSampling(english).details,JSON.parse(readFileSync(join(oracle,'sampling.json'))))
})

test('historical examples reproduce input conditions, scores and repeated-input counts', {
  skip: !process.env.GLYPH_STATS_FULL || pack.skip
}, async () => {
  const {checkCases} = await import('../../experiments/analysis/check_cases.mjs')
  const {cases,repeatTasks} = checkCases(historical)
  assert.equal(cases,7)
  assert.equal(repeatTasks,119)
})

test('English report reproduces every numeric field and TeX row', {skip: !english || !oracle}, async () => {
  const {reproduce} = await import('../../experiments/reproduce.mjs')
  const files = reproduce(english)
  for (const name of ['bars.tex','intervals.tex','strategy-total.tex','figure4.csv','table3.csv','table4.csv','summary.json']) {
    const expected = readFileSync(join(oracle,name),'utf8')
    if(name.endsWith('.tex')) assert.equal(files[name],expected.replaceAll('\r\n','\n'))
    if(name.endsWith('.json')) compare(JSON.parse(files[name]),JSON.parse(expected))
    if(name.endsWith('.csv')) {
      const rows = text=>text.trim().split(/\r?\n/).map(r=>r.split(',').map(v=>isNaN(v)?v:Number(v)))
      compare(rows(files[name]),rows(expected))
    }
  }
})

function compare(actual,expected,path='') {
  if(typeof expected==='number' && !Number.isInteger(expected)) {
    assert.ok(Math.abs(actual-expected)<1e-12,path+' differs by '+Math.abs(actual-expected))
  } else if (expected && typeof expected==='object') {
    assert.deepEqual(Object.keys(actual),Object.keys(expected),path)
    for(const [k,v] of Object.entries(expected)) compare(actual[k],v,path+'/'+k)
  } else assert.equal(actual,expected,path)
}
