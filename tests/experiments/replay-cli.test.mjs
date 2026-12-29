import assert from 'node:assert/strict'
import test from 'node:test'
import {spawnSync} from 'node:child_process'
import {existsSync,mkdtempSync,readFileSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
const cli=(...args)=>spawnSync(process.execPath,[join(import.meta.dirname,'../../experiments/replay.mjs'),...args],{encoding:'utf8',timeout:120000})
const archive=process.env.GLYPH_SOURCE_ARCHIVE
test('no default execution or arbitrary archive selection',()=>{
  const r=cli('--tasks','C','--render')
  assert.notEqual(r.status,0)
  assert.match(r.stderr,/--output/)
  const dup=cli('--tasks','C,C','--archive','bad.zip')
  assert.match(dup.stderr,/selection/)
})
test('verify-only path does not render or extract files',{skip:!archive},t=>{
  const temp=mkdtempSync(join(tmpdir(),'verify-pack-'))
  t.after(()=>rmSync(temp,{force:true,recursive:true}))
  const dir=join(temp,'unused')
  const check=cli('--archive',archive,'--output',dir)
  assert.equal(check.status,0,check.stderr)
  assert.equal(JSON.parse(check.stdout).sources,13923)
  assert.ok(!existsSync(dir))
})
test('a recorded missing draft source keeps its failure with resumable output',{skip:!archive},t=>{
  const output=mkdtempSync(join(tmpdir(),'replay-failure-'))
  t.after(()=>rmSync(output,{force:true,recursive:true}))
  const args=['--archive',archive,'--output',output,'--tasks','material-dots','--model','qwen3.8-flash','--method','nocode','--render']
  const r=cli(...args)
  assert.equal(r.status,0,r.stderr)
  const data=JSON.parse(readFileSync(join(output,'tasks/material-dots.json')))
  assert.equal(data.rows[0].decision,'format_error')
  assert.equal(data.rows[0].failed.length,128)
  const next=cli(...args,'--resume')
  assert.equal(next.status,0,next.stderr)
  assert.equal(JSON.parse(next.stdout).reusedTasks,1)
  assert.ok(!existsSync(join(output,'bars.tex')))
})
