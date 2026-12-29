import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,writeFileSync,rmSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {tmpdir} from 'node:os'
import {archiveLabels,materialize} from '../../evaluation/sampling/materialize.mjs'
import {read,domain} from '../../evaluation/protocol.mjs'
import {draw,records,runTasks} from '../../evaluation/sampling/regenerate.mjs'

function sandbox(t){
  const path=mkdtempSync(join(tmpdir(),'sampling-'))
  t.after(()=>rmSync(path,{recursive:true,force:true}))
  return path
}
test('detect archive labels before writing and reject mixed inputs',t=>{
  const dir=sandbox(t)
  const aliases=Object.entries(read('scripts/assets.json').inputs.valueAliases)
  for(const [name,map] of aliases)writeFileSync(join(dir,name+'.json'),JSON.stringify(Object.values(map)))
  assert.equal(archiveLabels(dir),false)
  const [one,labels]=aliases[0]
  writeFileSync(join(dir,one+'.json'),JSON.stringify(Object.keys(labels)))
  assert.throws(()=>archiveLabels(dir),/Mixed/)
})
test('ordered random access, worker results and materialization agree',async t=>{
  const dir=sandbox(t),names=['C','D','ovis','ovis-sea-level-threshold']
  const values=await runTasks(names,2,true)
  assert.deepEqual(values.map(v=>v.name),names)
  assert.deepEqual(values,await runTasks(names,1,true))
  for(const result of values){
    materialize(result,dir,false,false)
    materialize(result,dir,true,false)
    const d=domain(result.name)
    assert.deepEqual(draw(d,107),records(d)[107])
  }
  const file=join(dir,'C.json')
  writeFileSync(file,'invalid')
  assert.throws(()=>materialize(values[0],dir,false,false),/mismatch/)
  assert.equal(readFileSync(file,'utf8'),'invalid')
  await assert.rejects(runTasks(['C','unknown'],2),/Unknown task/)
  await assert.rejects(runTasks(names,0),/workers/)
})
