import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import { readFileSync, mkdtempSync, writeFileSync, rmSync, rmdirSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { native, decode } from './scoring/kernel.mjs'
import { loadTask, taskIDs, root, heldout } from './inputs.mjs'
import { EvaluationSession, combine, useEdits } from './evaluate.mjs'

test('reject malformed transfers and decode a complete RGBA run', () => {
  for (const bad of ['', 'R', 'LAA==','R!!!!','R/////wECAwQ=','TAAAA']) assert.throws(()=>decode(bad))
  const run = Buffer.from([0,0,16,0,1,2,3,4])
  const frame = decode('R'+run.toString('base64'))
  assert.equal(frame.length,4194304)
  assert.deepEqual(frame.subarray(-4),Buffer.from([1,2,3,4]))
  assert.deepEqual(decode('L'+frame.toString('base64')),frame)
})
test('native reduction covers transparent pixels, overflow, tails and four-connected exterior', () => {
  const empty=Buffer.alloc(4194304), white=Buffer.alloc(4194304,255)
  const black=Buffer.alloc(4194304,Buffer.from([0,0,0,255]))
  assert.equal(native.loss(empty,empty),0)
  assert.equal(native.loss(black,white),1)
  assert.equal(native.loss(empty,white),1)
  assert.equal(native.loss(Buffer.from([255,0,0,255]),white.subarray(0,4)),2/3)
  assert.throws(()=>native.loss(empty,white.subarray(1)))
  assert.throws(()=>native.exterior(Buffer.alloc(4)))
  black.writeUInt32LE(0xffffffff,0)
  black.writeUInt32LE(0xffffffff,4100)
  assert.equal(native.probable(black),true)
  native.exterior(black)
  assert.equal(black[3],0)
  assert.equal(black[4103],255)
  assert.equal(native.aggregate(Array(128).fill(1),8),1)
  assert.throws(()=>native.aggregate([NaN],8))
})
test('group decisions depend on public evidence and this group only',()=>{
  const pub={edit:true,signal:true,sign:'A'}
  assert.equal(useEdits({plate:true,structural:true},[pub,{edit:true,sign:'B'}]),false)
  assert.equal(useEdits({plate:true,structural:true},[pub,{edit:true,sign:'A'}]),true)
  assert.equal(useEdits({},[pub,{edit:false}]),false)
  assert.equal(useEdits({},[pub,{edit:true}]),true)
  assert.equal(useEdits({},[{error:'invalid'},{edit:true,signal:false}]),false)
})
test('combine sorts complete groups and preserves tail failure indices',()=>{
  const first={start:0,loss:Array(16).fill(0),failed:[]}
  const last={start:16,loss:[0,1,0],failed:[1]}
  const row=combine('C',19,[last,first])
  assert.deepEqual(row.failed,[17])
  assert.throws(()=>combine('C',19,[first,first]))
  assert.throws(()=>combine('C',19,[first]))
})
test('ordered public inputs resolve all designs including restricted tasks',()=>{
  assert.equal(taskIDs.length,571)
  let nested=0
  for(const name of taskIDs) {
    const task=loadTask(name)
    if(task.nested) nested++
    assert.equal(heldout(name).length,128)
  }
  assert.equal(nested,56)
  assert.throws(()=>loadTask('../C'))
})
test('Edge session: partial group, bad submission, reuse and order', {skip:process.env.GLYPH_RENDER_TEST!=='1'}, async()=>{
  const dir=mkdtempSync(join(tmpdir(),'g2c-'))
  const good=join(root,'examples/smartadp/Complete.vue')
  const partial=join(root,'examples/smartadp/Incomplete.vue')
  const bad=join(dir,'bad.vue')
  writeFileSync(bad,'<template><svg>')
  const s=new EvaluationSession({workers:2})
  try {
    const a=await s.score('C',good,{count:19})
    const err=await s.score('C',bad,{count:19})
    assert.equal(err.failed.length,19)
    assert.ok(err.compile_error)
    const b=await s.score('C',partial,{count:19})
    assert.ok(a.score<b.score)
    const c=await s.score('C',good,{count:19})
    assert.deepEqual(a.loss,c.loss)
    assert.deepEqual(a.failed,[])
    assert.equal(s.stats.hits,38)
    assert.equal(s.stats.publicPages,3)
    assert.equal(s.stats.submissionPages,6)
  } finally {
    await s.close()
    rmSync(bad)
    rmdirSync(dir)
  }
  await assert.rejects(s.score('C',good))
})

test('each mount receives its own options even in one Playwright call', {skip:process.env.GLYPH_RENDER_TEST!=='1'},async()=>{
  const dir=mkdtempSync(join(tmpdir(),'g2c-'))
  const file=join(dir,'counter.vue')
  writeFileSync(file, '<script setup lang="ts">\n'+
    'const props=defineProps<{options:{seen?:boolean}}>()\n'+
    'if(props.options.seen) throw Error("Options leaked between records")\n'+
    'props.options.seen=true\n</script>\n'+
    '<template><svg viewBox="0 0 10 10"><circle cx="5" cy="5" r="3" /></svg></template>')
  const s=new EvaluationSession({workers:1})
  try{
    const r=await s.score('C',file,{count:5})
    assert.deepEqual(r.failed,[])
  }finally{
    await s.close()
    rmSync(file)
    rmdirSync(dir)
  }
})

test('a late completion ends the current group page before the next record', async()=>{
  const host={dataset:{}}
  let now=0,calls=0
  const window={
    scheduleRender(){calls++;now+=7100;host.dataset.state='ok'},
    createCamera:()=>async()=>'unused',
    inspectBacking:()=>({edit:false})
  }
  const script=readFileSync(new URL('./rendering/batch.js',import.meta.url),'utf8')
  vm.runInNewContext(script,{window,document:{querySelector:()=>host},setTimeout,clearTimeout,
    performance:{now:()=>now},structuredClone,MutationObserver:class{observe(){}disconnect(){}}})
  const rows=await window.beginGroup({inputs:[{},{}],start:7,mode:{}})
  assert.equal(calls,1)
  assert.equal(rows[0].index,7)
  assert.equal(rows[0].timedOut,true)
  await assert.rejects(window.beginGroup({inputs:[{}],start:0,mode:{ref:true}}),/timed out/)
})
test('a stopped browser worker can be replaced between submissions', {skip:process.env.GLYPH_RENDER_TEST!=='1'},async()=>{
  const s=new EvaluationSession({workers:1})
  try{
    const path=join(root,'examples/smartadp/Complete.vue')
    const first=await s.score('C',path,{count:2})
    const lane=s.lanes[0]
    await lane.close()
    const next=await s.score('C',path,{count:2})
    assert.notEqual(lane,s.lanes[0])
    assert.deepEqual(first,next)
    assert.equal(s.stats.hits,0)
  }finally{await s.close()}
})
