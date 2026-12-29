import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync,existsSync} from 'node:fs'
import {join} from 'node:path'
import {experiments,options,loadArchive,readJson} from '../../experiments/analysis/archive.mjs'
import {spawnSync} from 'node:child_process'
const latest=join(experiments,'results','english')
test('protect installed packs even when the destination does not exist yet',()=>{
  const old=join(experiments,'data')
  assert.equal(options(['--data',old]).output,join(experiments,'generated','historical'))
  assert.throws(()=>options(['--output',join(old,'unexpected')]),/separate/)
  if(process.platform==='win32')assert.throws(()=>options(['--output',join(experiments,'RESULTS','english','expected','new')]),/separate/)
})
test('published comparison and setup results resolve the same English snapshot',()=>{
  const {data,output}=options([])
  assert.equal(data,latest)
  assert.equal(output,join(experiments,'generated'))
  assert.equal(loadArchive(data).historical,false)
  assert.throws(()=>options(['--output',join(latest,'expected')]),/separate|protected/)
  const check=spawnSync(process.execPath,[join(experiments,'../scripts/setup.mjs'),'--verify','results'],{encoding:'utf8'})
  assert.equal(check.status,0,check.stderr)
  assert.ok(check.stdout.includes('english-20261229'))
  assert.equal(readJson(join(latest,'expected','summary.json')).complete,12806)
})
test('English replay covers all 28 combinations and retains failed configurations',async()=>{
  const {verifyRun}=await import('../../experiments/analysis/submissions.mjs')
  const {configurations,sources,reused,failures}=verifyRun()
  assert.deepEqual([configurations,sources,reused],[15988,13923,392])
  assert.deepEqual(failures,{format_error:1957,no_draft:99,intermediate_format:6,visible_budget:3})
})
test('package verification rejects a wrong source ZIP before execution',async()=>{
  const {openSources}=await import('../../experiments/analysis/submissions.mjs')
  assert.throws(()=>openSources(Buffer.from('wrong run')),/digest/)
})
test('unpacked source contents match all published digests',{skip:!process.env.GLYPH_SOURCE_ARCHIVE},async()=>{
  const {openSources}=await import('../../experiments/analysis/submissions.mjs')
  assert.equal(Object.keys(openSources(readFileSync(process.env.GLYPH_SOURCE_ARCHIVE))).length,13923)
})
