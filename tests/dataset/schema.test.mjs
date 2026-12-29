import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve } from 'node:path'
import test from 'node:test'
import Ajv2020 from 'ajv/dist/2020.js'

const root = resolve(import.meta.dirname, '../..')
const read = file => JSON.parse(readFileSync(join(root, file), 'utf8'))
const schemaDir = 'dataset/schemas'
const designs = read('dataset/designs/index.json')
const glyphs = read('dataset/glyphs/index.json')
const tasks = read('benchmark/tasks.json')
const ajv = new Ajv2020({ strict: true })

function validator(name) {
  const id = name + '.schema.json'
  const validate = ajv.getSchema(id)
  assert.ok(validate, 'Missing schema ' + id)
  return validate
}

function check(name, file, value = read(file)) {
  const validate = validator(name)
  if (!validate(value)) assert.fail(file + ' ' + ajv.errorsText(validate.errors))
}

function reject(name, value, reason) {
  assert.equal(validator(name)(value), false, reason)
}

test.before(() => {
  for (const file of readdirSync(join(root, schemaDir)).filter(f => f.endsWith('.schema.json'))) {
    const schema = read(join(schemaDir, file))
    assert.equal(schema.$id, file)
    ajv.addSchema(schema)
  }
})

test('validate the three indexes and every design and source document', () => {
  check('glyph-index', 'dataset/glyphs/index.json', glyphs)
  check('design-index', 'dataset/designs/index.json', designs)
  check('tasks', 'benchmark/tasks.json', tasks)
  for (const [folder, name, file] of [['designs', 'design', 'design.json'], ['glyphs', 'sources', 'sources.json']]) {
    const ids = readdirSync(join(root, 'dataset', folder), { withFileTypes: true })
      .filter(dir => dir.isDirectory() && dir.name !== '_shared').map(dir => dir.name)
    assert.deepEqual(ids.sort(), Object.keys(designs).sort())
    for (const id of ids) check(name, 'dataset/' + folder + '/' + id + '/' + file)
  }
})

test('check source coordinates, instance links and encoding field references', () => {
  function rectangle([x1, y1, x2, y2], id) {
    assert.ok(x1 < x2 && y1 < y2, 'Empty or reversed rectangle for ' + id)
  }
  for (const [id, row] of Object.entries(glyphs)) {
    assert.equal(row.source.scene, id.split(':')[0], id)
    rectangle(row.bbox, id)
  }
  let fields = 0, encodings = 0
  for (const [id, info] of Object.entries(designs)) {
    const { description, variants, input } = read(info.file)
    const s = description.semantics
    fields += Object.keys(s.fields).length
    encodings += s.encodings.length
    for (const encoding of s.encodings) {
      for (const field of encoding.fields) assert.ok(Object.hasOwn(s.fields, field), id + ' ' + field)
    }
    if (input) assert.equal(input.instance, info.instance, id)
    for (const { reference, contract } of Object.values(variants)) {
      rectangle(reference.referenceRectangle, contract.design)
      assert.equal(glyphs[reference.frozenAnchor].designId, id)
    }
  }
  assert.equal(fields, 5088)
  assert.equal(encodings, 1724)
})

test('reject malformed instance identifiers, coordinates, provenance and crop groups', () => {
  const [id, row] = Object.entries(glyphs)[0]
  reject('glyph-index', { bad: row }, 'malformed instance ID')
  reject('glyph-index', { [id]: { ...row, bbox: [0, 0, 100] } }, 'incomplete rectangle')
  reject('glyph-index', { [id]: { ...row, source: { ...row.source, page: 0 } } }, 'invalid page')
  reject('glyph-index', { [id]: { ...row, state: 'candidate' } }, 'unverified candidate')
  const { images, designId } = read('dataset/glyphs/C/sources.json')
  const [filename, rows] = Object.entries(images)[0]
  reject('sources', { designId, images: { [filename]: [] } }, 'empty crop group')
  reject('sources', { designId, images: { 'image.webp': rows } }, 'missing asset ID')
  reject('sources', { designId, images: { [filename]: [{ ...rows[0], scene: null }] } }, 'missing scene')
})

test('distinguish catalog entries, benchmark variants and task selectors', () => {
  const catalog = Object.values(designs).find(entry => entry.instance)
  const example = designs.C.variants.default
  reject('design-index', { C: { ...designs.C, variants: {} } }, 'missing catalog input link')
  reject('design-index', { C: { ...catalog, variants: { default: example } } }, 'mixed entry kinds')
  reject('design-index', { C: { ...designs.C, file: '../design.json' } }, 'path outside dataset')
  reject('tasks', { C: { designId: 'C', variant: '' } }, 'empty variant')
  reject('tasks', { C: { ...tasks.C, typo: 'default' } }, 'unrecognized selector')
  const doc = read(designs.C.file)
  reject('design', { ...doc, variants: {} }, 'catalog record missing input')
  doc.description.semantics.encodings[0].evidence = 'certain'
  reject('design', doc, 'unknown evidence category')
})

test('validate flat and nested interfaces, including the reference adapter metadata', () => {
  const flat = read(designs.C.file)
  const nested = read(designs['algebraic-tensor'].file)
  const direct = flat.variants.default
  const wrapped = nested.variants.default
  reject('contract', { ...direct.contract, propsType: 'mixed' }, 'mixed interfaces')
  reject('contract', { ...wrapped.contract, example: wrapped.contract.example.record }, 'lost context')
  reject('reference', { ...direct.reference, bundle: 'bundles/bad.js' }, 'unpinned renderer')
  reject('reference', { ...wrapped.reference, imageSHA256: 'bad' }, 'invalid preview digest')
  reject('reference', { ...wrapped.reference, localAssets: ['../private.pdf'] }, 'invalid artwork path')
  delete wrapped.reference.recordKeys
  reject('design', nested, 'nested interface missing adapter keys')
})

test('reject invalid leaf rules, nested structures and cross-field constraints', () => {
  const domain = field => ({ fields: { data: field } })
  reject('domain', domain({ type: 'number', min: 0 }), 'missing upper bound')
  reject('domain', domain({ type: 'integer', min: 0, max: 0.5 }), 'fractional integer bound')
  reject('domain', domain({ type: 'array', minItems: 1, maxItems: 4, items: { type: 'enum', values: [] } }),
    'empty choice set inside array')
  reject('domain', domain({ type: 'tuple', items: [{ type: 'object', fields: { value: { type: 'typo' } } }] }),
    'unknown kind inside tuple')
  reject('domain', domain({ type: 'union', variants: [] }), 'empty union')
  reject('domain', { ...read(designs.C.file).variants.default.domain, orderedPairs: [['speed']] },
    'missing second field of an ordered pair')
})
