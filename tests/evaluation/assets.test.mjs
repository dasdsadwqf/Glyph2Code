import test from 'node:test'
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {mkdtempSync,writeFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {specs, localArtwork} from '../../evaluation/rendering/assets.mjs'
import {sha} from '../../evaluation/inputs.mjs'
import {spawnSync} from 'node:child_process'
import {fileURLToPath} from 'node:url'

const entry=fileURLToPath(new URL('../../evaluation/evaluate.mjs',import.meta.url))
test('rendering never silently picks one of two artwork sources',()=>{
  const result=spawnSync(process.execPath,[entry,'eye-flower','--artwork-stdin','--artwork-dir','.','--example','unused.png'],{encoding:'utf8',input:'{}'})
  assert.notEqual(result.status,0)
  assert.match(result.stderr,/Choose one artwork source/)
})
test('default evaluation runs the two reviewed examples on all draws',{skip:process.env.GLYPH_RENDER_TEST!=='1'},()=>{
  const result=spawnSync(process.execPath,[entry],{encoding:'utf8',timeout:180000})
  assert.equal(result.status,0,result.stderr)
  const rows=JSON.parse(result.stdout)
  assert.deepEqual(rows.map(r=>r.submission),['Complete.vue','Incomplete.vue'])
  assert.ok(rows.every(r=>r.task==='C'&&r.count===128&&r.failed.length===0))
  assert.ok(rows[0].score<rows[1].score)
})

test('restricted artwork requires the selected, checksum-verified edition', async t=>{
  const dir=mkdtempSync(join(tmpdir(),'private-assets-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  await assert.rejects(localArtwork(dir,['C']),/Unknown/)
  await assert.rejects(localArtwork(dir,['eye-flower']),/Supply/)
  writeFileSync(join(dir,specs['eye-flower.webp'].pdf+'.pdf'),'unrelated')
  await assert.rejects(localArtwork(dir,['eye-flower']),/edition mismatch/)
})
test('recover all ten original asset digests in memory',{skip:!process.env.GLYPH_ARTWORK_DIR},async()=>{
  const images=await localArtwork(process.env.GLYPH_ARTWORK_DIR)
  assert.equal(Object.keys(images).length,10)
  for(const [k,v] of Object.entries(specs)){
    assert.equal(sha(Buffer.from(images[k].split(',')[1],'base64')),v.sha256,k)
  }
})
