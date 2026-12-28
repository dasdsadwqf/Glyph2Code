// Derive one filename-indexed source record per design from the instance catalog.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import assert from 'node:assert/strict'

const { values: { local, check } } = parseArgs({ options: {
  local: { type: 'boolean' }, check: { type: 'boolean' }
}})
const root = resolve(import.meta.dirname, '../dataset/glyphs')
const instances = JSON.parse(readFileSync(join(root, 'index.json'), 'utf8'))
const designs = new Map()
let crops = 0
for (const [instanceId, row] of Object.entries(instances)) {
  const { designId, imageAssetId, localImage, source, bbox } = row
  assert(/^[\w-]+$/.test(designId) && /^[a-f0-9]{64}$/.test(imageAssetId), instanceId)
  assert.equal(localImage, `dataset/glyphs/${designId}/${imageAssetId}.webp`)
  assert(source.paper && Number.isInteger(source.page) && source.page > 0, instanceId)
  assert(Array.isArray(bbox) && bbox.length === 4 && bbox.every(Number.isFinite), instanceId)
  if (!designs.has(designId)) designs.set(designId, {})
  const images = designs.get(designId)
  const filename = basename(localImage)
  if (!images[filename]) {
    if (local) assert(existsSync(join(root, designId, filename)), 'Missing crop: ' + localImage)
    images[filename] = []
    crops++
  }
  // Different annotations can refer to the same crop, even from different panels.
  images[filename].push({ instanceId, ...source, bbox })
}

for (const [designId, images] of designs) {
  const dir = join(root, designId)
  const file = join(dir, 'sources.json')
  const text = JSON.stringify({ designId, images }, null, 2) + '\n'
  const before = existsSync(file) ? readFileSync(file, 'utf8') : null
  if (before === text) continue
  assert(!check, 'Missing or stale source index: ' + file)
  if (before !== null) assert.equal(JSON.parse(before).designId, designId, file)
  mkdirSync(dir, { recursive: true })
  writeFileSync(file, text)
}
console.log(designs.size, 'designs,', crops, 'crops,', Object.keys(instances).length, 'annotations')
