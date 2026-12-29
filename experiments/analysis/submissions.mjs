// Public inventory. Never execute a submission during archive verification.
import assert from 'node:assert/strict'
import {join} from 'node:path'
import {readFileSync} from 'node:fs'
import {unzipSync} from 'fflate'
import {englishDir,loadArchive,models,strategies} from './archive.mjs'
import {sha} from '../../evaluation/inputs.mjs'
import ids from '../configs/english.json' with {type:'json'}

const digest='703ac129001959e9cc36ffebc5e002878f7d7b94647d134ebb46f53ba8ed556d'
const raw=readFileSync(join(englishDir,'submissions.json'))
assert.equal(sha(raw),digest,'Submission inventory digest')
export const manifest=JSON.parse(raw)
export const modelIds=ids.models,methodIds=ids.methods
export const filename=(model,method,task)=>'submissions/'+model+'/'+method+'/'+task+(method==='piccl'?'.js':'.vue')
const unavailable=['no_draft','format_error','intermediate_format','visible_budget']

export function verifyRun(archive=loadArchive(englishDir)){
  assert.equal(archive.historical,false)
  assert.equal(manifest.run,'english-20261229')
  assert.equal(manifest.measurements,sha(readFileSync(join(englishDir,'measurements.npz'))))
  assert.deepEqual(modelIds,['glm-5.4','kimi-k3.1-pro','qwen3.8-flash','qwen4-35b-a3b'])
  assert.deepEqual(methodIds,['direct','db','nocode','plan','critique','repair','piccl'])
  assert.equal(modelIds.length,models.length)
  assert.equal(methodIds.length,strategies.length)
  assert.deepEqual(Object.keys(manifest.tasks),archive.task)
  let configurations=0,sources=0,reused=0
  const failures={}
  for(const task of archive.task){
    const {submissions,drawSHA256}=manifest.tasks[task]
    assert.match(drawSHA256,/^[a-f0-9]{64}$/)
    assert.deepEqual(Object.keys(submissions),modelIds)
    for(const model of modelIds){
      assert.deepEqual(Object.keys(submissions[model]),methodIds)
      for(const method of methodIds){
        const {status,decision,sha256,reused:reuse}=submissions[model][method]
        const i=configurations++
        assert.equal(typeof reuse,'boolean')
        if(reuse)reused++
        if(status==='generated'){
          assert.match(sha256,/^[a-f0-9]{64}$/)
          assert.ok(['ok','runtime','compile_error','factory_error'].includes(decision))
          sources++
        }else{
          assert.ok(unavailable.includes(status))
          assert.equal(sha256,null)
          assert.equal(decision,status)
          failures[status]=(failures[status]??0)+1
        }
        assert.equal(decision==='ok',Boolean(archive.ok[i]),task)
        assert.equal(!['ok','runtime'].includes(decision),Boolean(archive.fixed[i]),task)
      }
    }
  }
  assert.equal(sources,manifest.archive.files)
  return {run:manifest.run,configurations,sources,reused,failures}
}

// Only the exact, publicly indexed source pack may be extracted. Look up
// expected names rather than accepting paths supplied by a ZIP entry.
export function openSources(bytes){
  assert.equal(sha(bytes),manifest.archive.sha256,'Submission ZIP digest')
  const files=unzipSync(bytes)
  assert.equal(Object.keys(files).length,manifest.archive.files)
  for(const [task,{submissions}] of Object.entries(manifest.tasks)){
    for(const m of modelIds)for(const s of methodIds){
      const {sha256}=submissions[m][s]
      if(!sha256)continue
      const path=filename(m,s,task)
      assert.ok(files[path],'Missing '+path)
      assert.equal(sha(files[path]),sha256,path)
    }
  }
  return files
}
