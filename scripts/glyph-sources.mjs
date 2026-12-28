// Render provenance from the canonical instance index. A single crop can have several annotations.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { basename, join, resolve } from 'node:path'
import { parseArgs } from 'node:util'
import assert from 'node:assert/strict'

const { values: { local, check } } = parseArgs({ options: {
  local: { type: 'boolean' }, check: { type: 'boolean' }
}})
const root = resolve(import.meta.dirname, '../dataset/glyphs')
const instances = JSON.parse(readFileSync(join(root, 'index.json')))
const designs = new Map()
const prefixes = new Map()
for (const [id, row] of Object.entries(instances)) {
  const { designId: design, imageAssetId: hash, source } = row
  assert(/^[\w-]+$/.test(design) && /^[a-f0-9]{64}$/.test(hash) && /^[\w.:-]+$/.test(id))
  assert(Number.isInteger(source.page) && source.page > 0, id)
  assert(Array.isArray(row.bbox) && row.bbox.length === 4 && row.bbox.every(Number.isFinite), id)
  assert.equal(row.localImage, 'dataset/glyphs/' + design + '/' + hash + '.webp')
  const prefix = hash.slice(0, 12)
  assert(!prefixes.has(prefix) || prefixes.get(prefix) === hash, 'Ambiguous image prefix')
  prefixes.set(prefix, hash)
  if (!designs.has(design)) designs.set(design, new Map())
  const papers = designs.get(design)
  if (!papers.has(source.paper)) papers.set(source.paper, [])
  papers.get(source.paper).push({ ...source, id, prefix, file: basename(row.localImage), bbox: row.bbox })
}

function clean(value) {
  return String(value).replaceAll('&lt;', '<').replaceAll('&gt;', '>').replaceAll('&amp;', '&')
    .replace(/<\/?(?:i|italic|b|bold)>/gi, '').replace(/\s+/g, ' ').replace(/ +:/g, ':').trim()
}
const html = value => clean(value).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const md = value => html(value).replaceAll('|', '&#124;').replaceAll('`', '&#96;')
const figure = f => /^(?:Table|Figure|表|图)/i.test(f) ? f : 'Fig. ' + f
function emit(path, text) {
  const before = existsSync(path) ? readFileSync(path, 'utf8') : null
  if (before === text) return
  assert(!check, 'Missing or stale guide: ' + path)
  assert(before === null || before.includes('<!-- glyph-sources.mjs -->'), 'Existing user file: ' + path)
  writeFileSync(path, text)
}

const hasViewer = existsSync(join(root, 'browse.html'))
for (const [design, papers] of designs) {
  const dir = join(root, design)
  if (!check) mkdirSync(dir, { recursive: true })
  const count = [...papers.values()].reduce((sum, rows) => sum + rows.length, 0)
  const lines = ['# ' + design + ' · Source annotations', '', '<!-- glyph-sources.mjs -->', '',
    '[Design and code](../../designs/' + design + '/) · [All instances](../index.json)', '',
    'Match the first 12 characters of a local WebP filename to the crop column. Each row is one annotation. A dash indicates an unspecified panel. Crops are private.', '']
  const page = [`<!doctype html><html lang="zh-CN"><meta charset="utf-8"><!-- glyph-sources.mjs -->
<meta name="viewport" content="width=device-width,initial-scale=1"><title>${design} · 原图出处</title>
<style>
body{margin:26px auto;padding:0 24px;max-width:1160px;background:#f6f8fb;color:#193454;font:15px/1.65 "Segoe UI","Microsoft YaHei",sans-serif}
a{color:#135da1;text-underline-offset:3px}h1{margin:12px 0 0;font-size:26px}h2{font-size:18px;max-width:88ch;line-height:1.45;margin:22px 0 12px}
section{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,300px),1fr));gap:14px}
article{background:white;padding:16px;border:1px solid #d7dfe7;border-radius:8px;overflow-wrap:anywhere}
img{display:block;width:100%;height:186px;object-fit:contain;margin:0 0 14px}small{color:#4a6278;display:block;margin-top:4px}code{font-size:13px}
</style>${hasViewer
    ? `<a href="../browse.html#${design}">对照组件渲染、输入和源码 →</a>`
    : `<a href="../../designs/${design}/README.md">查看设计说明与源码链接 →</a>`}
<h1>${design} · 原图出处</h1>${papers.size} 篇论文，${count} 条标注。点击图片打开裁图。标注框坐标以原图为准。`]
  for (const [paper, rows] of papers) {
    lines.push('## ' + md(paper), '', '| Instance ID | Crop prefix | Page | Figure or table | Panel |',
      '|---|---|---:|---|---|')
    page.push('<h2>' + html(paper) + '</h2><section>')
    rows.sort((a,b) => a.page - b.page || a.id.localeCompare(b.id, 'en', { numeric: true }))
    for (const r of rows) {
      const loc = figure(r.figure)
      lines.push(`| \`${md(r.id)}\` | \`${r.prefix}\` | ${r.page} | ${md(loc)} | ${md(r.panel ?? '—')} |`)
      if (!local) continue
      assert(existsSync(join(dir, r.file)), 'Missing private crop: ' + r.file)
      page.push(`<article><a href="${r.file}"><img loading="lazy" src="${r.file}" alt="${r.prefix}"></a>
<strong>第 ${r.page} 页 · ${html(loc)}${r.panel == null ? '' : ' · ' + html(r.panel)}</strong>
<small>文件 <a href="${r.file}">${r.prefix}….webp</a>　标注框 [${r.bbox.join(', ')}]</small>
<small>实例 <code>${html(r.id)}</code></small></article>`)
    }
    lines.push('')
    page.push('</section>')
  }
  emit(join(dir, 'README.md'), lines.join('\n'))
  if (local) emit(join(dir, '00-来源.html'), page.join('\n') + '\n</html>\n')
}
console.log(designs.size, 'designs,', prefixes.size, 'crops,', Object.keys(instances).length, 'annotations')
