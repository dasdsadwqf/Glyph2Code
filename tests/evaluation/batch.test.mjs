import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {copyFileSync,existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {count,heldout,lambda,root,taskIDs} from '../../evaluation/inputs.mjs'
import {kernel} from '../../evaluation/scoring/kernel.mjs'

const read=file=>JSON.parse(readFileSync(file,'utf8'))
const evaluator=join(root,'evaluation/evaluate.mjs')
function files(t){
  const dir=mkdtempSync(join(tmpdir(),'glyph-batch-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const submissions=join(dir,'model','method'),output=join(dir,'output')
  mkdirSync(submissions,{recursive:true})
  const write=(name,text='')=>writeFileSync(join(submissions,name),text)
  const task=name=>read(join(output,'tasks',name+'.json'))
  const run=(...args)=>spawnSync(process.execPath,[evaluator,'--submissions',submissions,'--output',output,...args],{encoding:'utf8'})
  return {submissions,output,write,task,run}
}

test('a batch distinguishes penalties from missing private artwork and can resume', t=>{
  const {run,task,write,output}=files(t)
  write('eye-flower.vue')
  write('E.js')
  const args=['--tasks','C,eye-flower']
  const r=run(...args)
  assert.equal(r.status,2,r.stderr)
  const summary=read(join(output,'summary.json'))
  assert.deepEqual([summary.score,summary.availableScore,summary.no_image,summary.missing,summary.unavailable],[null,1,1,1,1])
  assert.deepEqual(summary.unselected,['E'])
  assert.deepEqual(summary.tasks.map(r=>r.task),['C','eye-flower'])
  const missing=task('C')
  assert.equal(missing.reason,'missing')
  assert.deepEqual(missing.loss,Array(count).fill(1))
  assert.deepEqual(missing.failed,Array.from({length:count},(_,i)=>i))
  const blocked=task('eye-flower')
  assert.deepEqual([blocked.status,blocked.score,blocked.loss,blocked.failed],['unavailable',null,null,null])
  assert.match(run(...args).stderr,/resume/)
  assert.equal(run(...args,'--resume').status,2)
  write('eye-flower.vue','new code')
  assert.match(run(...args,'--resume').stderr,/changed/)
  assert.equal(task('eye-flower').sourceSHA256,blocked.sourceSHA256)
})

test('rejects ambiguous selections, unknown files and mixed modes before scoring',t=>{
  const {run,write,output}=files(t)
  assert.match(run('--tasks','C,C').stderr,/Duplicate/)
  assert.match(run('--tasks','C,unknown').stderr,/Unknown task/)
  assert.match(run('--tasks','').stderr,/task/i)
  assert.match(run('--tasks','C','--tasks','D').stderr,/Duplicate/)
  assert.match(run('--count','2').stderr,/--count/)
  assert.match(run('C','--vue','foo').stderr,/--submissions/)
  write('C.vue')
  write('C.js')
  assert.match(run('--tasks','D').stderr,/Duplicate/)
  assert.equal(existsSync(output),false)
  const other=files(t)
  other.write('Typo.vue')
  assert.match(other.run('--tasks','D').stderr,/Unknown task/)
  const wrong=files(t)
  wrong.write('D.ts')
  assert.match(wrong.run().stderr,/D\.ts/)
})

test('all 571 selected by default, with archived failures counted once and kept distinct', async t=>{
  const {evaluateBatch}=await import('../../evaluation/batch.mjs')
  const {submissions,output,task,write}=files(t)
  const failures={C:'format_error',D:'no_draft',E:'visible_budget',acseeker:'intermediate_format'}
  const opts={submissions,output,failures}
  await assert.rejects(evaluateBatch({...opts,failures:{C:'other'}}),/Unknown archived failure/)
  await assert.rejects(evaluateBatch({...opts,failures:new Map(Object.entries(failures))}),/failures/)
  const result=await evaluateBatch(opts)
  assert.deepEqual(result.tasks.map(r=>r.task),taskIDs)
  assert.deepEqual([result.score,result.no_image,result.missing,result.unavailable],[1,571,567,0])
  for(const [name,why] of Object.entries(failures))assert.equal(task(name).reason,why)
  write('C.vue')
  await assert.rejects(evaluateBatch({...opts,resume:true}),/Duplicate/)
})

test('only failed indices determine completion, even for valid loss 1',async()=>{
  const {taskReport,summarize}=await import('../../evaluation/batch.mjs')
  const a=taskReport({task:'C',count,score:1,loss:Array(count).fill(1),failed:[]})
  const loss=Array(count).fill(0)
  loss[2]=1
  const b=taskReport({task:'D',count,score:kernel.aggregate(loss,lambda),loss,failed:[2]})
  const c=taskReport({task:'E',count,score:1,loss:Array(count).fill(1),failed:Array.from({length:count},(_,i)=>i)})
  const summary=summarize([a,b,c])
  assert.deepEqual([a.status,b.status,c.status],['complete','partial','no_image'])
  assert.deepEqual([summary.complete,summary.partial,summary.no_image,summary.score],[1,1,1,(1+b.score+1)/3])
  assert.throws(()=>taskReport({...b,failed:[2,2]}))
  assert.throws(()=>taskReport({...b,failed:[count]}))
  assert.throws(()=>taskReport({...b,failed:[1]}))
})

test('after an interruption only absent tasks are rerun, with identical inputs and configuration',t=>{
  const {run,output}=files(t)
  const args=['--tasks','C,D']
  assert.equal(run(...args).status,0)
  rmSync(join(output,'summary.json'))
  rmSync(join(output,'tasks','D.json'))
  assert.match(run(...args,'--resume','--repeat-public').stderr,/changed/)
  const resumed=run(...args,'--resume')
  assert.equal(resumed.status,0,resumed.stderr)
  const summary=read(join(output,'summary.json'))
  assert.deepEqual([summary.reused,summary.missing],[1,2])
  writeFileSync(join(output,'tasks','C.json'),'{')
  assert.match(run(...args,'--resume').stderr,/checkpoint.*C/i)
})

const installed=existsSync(join(root,'benchmark/heldout')) && existsSync(join(root,'evaluation/rendering/bundles'))
test('a broken Vue file gets a full penalty, and corrupt checkpoints stop resumption',{skip:!installed},t=>{
  const {run,task,write,output}=files(t)
  write('C.vue','<template><svg>')
  const args=['--tasks','C','--workers','1']
  const r=run(...args)
  assert.equal(r.status,0,r.stderr)
  const row=task('C')
  assert.ok(row.compile_error)
  assert.equal(row.reason,'compile_error')
  assert.deepEqual([row.status,row.score,row.failed.length],['no_image',1,count])
  const resume=run(...args,'--resume')
  assert.equal(resume.status,0,resume.stderr)
  assert.equal(JSON.parse(resume.stdout).reused,1)
  writeFileSync(join(output,'tasks','C.json'),JSON.stringify({...row,score:0}))
  assert.match(run(...args,'--resume').stderr,/checkpoint/i)
})

test('SmartAdP and a PiCCL factory go through the same 128-draw batch CLI',
  {skip:!installed||process.env.GLYPH_RENDER_TEST!=='1'},t=>{
  const {run,task,submissions,write,output}=files(t)
  copyFileSync(join(root,'examples/smartadp/Complete.vue'),join(submissions,'C.vue'))
  write('D.js','(P,r) => r.speed > 0.5 ? [] : [new P.Rect({x:40,y:40,width:16,height:16,fill:"#000000"})]')
  const args=['--tasks','C,D,E','--workers','2','--depth','1']
  const r=run(...args)
  assert.equal(r.status,0,r.stderr)
  const c=task('C'),d=task('D'),summary=read(join(output,'summary.json'))
  assert.equal(c.loss.length,128)
  assert.equal(c.failed.length,0)
  assert.ok(c.score<0.1)
  assert.deepEqual([d.submission,d.status],['D.js','partial'])
  assert.deepEqual(d.failed,heldout('D').flatMap((r,i)=>r.speed>0.5?[i]:[]))
  assert.equal(d.score,kernel.aggregate(d.loss,lambda))
  assert.deepEqual([summary.complete,summary.partial,summary.missing,summary.no_image],[1,1,1,1])
  assert.equal(summary.score,(c.score+d.score+1)/3)
  const second=run(...args,'--resume')
  assert.equal(second.status,0,second.stderr)
  assert.equal(JSON.parse(second.stdout).reused,3)
})
