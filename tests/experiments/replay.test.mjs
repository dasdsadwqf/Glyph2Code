import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {sha,loadTask} from '../../evaluation/inputs.mjs'
import {join} from 'node:path'
import {englishDir,loadArchive} from '../../experiments/analysis/archive.mjs'
import {manifest,methodIds,modelIds} from '../../experiments/analysis/submissions.mjs'
import {fromRows,probeRecords,verifyProbes,compareFiles} from '../../experiments/analysis/replay-results.mjs'
const archive=loadArchive(englishDir)
test('replay pins each resolved design and checks all saved browsers before filling any gap',async t=>{
  const {taskHashes,readCheckpoints}=await import('../../experiments/replay.mjs')
  const hashes=taskHashes(['C','D'])
  assert.equal(hashes.C,sha(JSON.stringify(loadTask('C'))))
  assert.notEqual(hashes.D,hashes.C)
  const dir=mkdtempSync(join(tmpdir(),'replay-gaps-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const path=id=>join(dir,id+'.json')
  const save=(task,browser)=>{
    const data={run:'r',task,browser,rows:[]}
    writeFileSync(path(task),JSON.stringify({...data,checksum:sha(JSON.stringify(data))}))
  }
  save('D','1')
  save('E','2')
  const check=()=>readCheckpoints(['C','D','E'],path,'r',{checkBrowser(v){if(v!=='1')throw Error('different version')}})
  assert.throws(check,/different version/)
  save('E','1')
  assert.deepEqual([...check().keys()],['D','E'])
})
test('6,413 probe records match all 15,988 archived diagnostic scores',()=>{
  assert.equal(Object.keys(probeRecords()).length,571)
  assert.equal(verifyProbes(archive),179564)
})
function* frozenRows(){
  let i=0
  for(const task of archive.task)for(const model of modelIds)for(const method of methodIds){
    const {decision}=manifest.tasks[task].submissions[model][method]
    const loss=Array.from(archive.loss.subarray(i*128,i*128+128))
    const failed=Array.from(archive.failed.subarray(i*128,i*128+128)).flatMap((v,j)=>v?[j]:[])
    yield {task,model,method,decision,loss,failed,public:Number.isNaN(archive.public[i])?null:archive.public[i],diagnostic:archive.old[i]}
    i++
  }
}
test('a replay rebuilds every score independently of stored outcomes and rejects partial grids',async()=>{
  const fake={...archive,loss:null,scores:null,public:null,old:null,ok:null,failed:null}
  const r=fromRows(fake,frozenRows())
  for(const k of ['scores','loss','fixed','failed','none','ok','old','public'])assert.deepEqual(r[k],archive[k],k)
  assert.throws(()=>fromRows(fake,[]),/Incomplete/)
  const first=frozenRows().next().value
  assert.throws(()=>fromRows(fake,[first,first]),/order/)
  assert.throws(()=>fromRows(fake,[{...first,failed:[0]}]),/failure/)
  if(process.env.GLYPH_STATS_FULL){
    const {report}=await import('../../experiments/reproduce.mjs')
    const {samplingReport}=await import('../../experiments/analysis/check_sampling.mjs')
    assert.equal(compareFiles({...report(r),'sampling.json':JSON.stringify(samplingReport(r).details)}),8)
  }
})
test('figure and table checks catch missing, changed and malformed output',()=>{
  const expected=readFileSync(join(englishDir,'expected/figure4.csv'),'utf8')
  assert.throws(()=>compareFiles({}),/Missing/)
  assert.throws(()=>compareFiles({'figure4.csv':expected.replace('GLM','ALTERED')}),/differs/)
  assert.throws(()=>compareFiles({'figure4.csv':expected.replace('0.3989','0.2989')}),/differs/)
})
