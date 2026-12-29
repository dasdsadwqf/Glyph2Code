import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync, readFileSync, readdirSync, rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import * as p from '../../evaluation/protocol.mjs'
import {sha} from '../../evaluation/inputs.mjs'

test('export only the two verified public files, never an existing directory', t => {
  const dir=mkdtempSync(join(tmpdir(),'public-task-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const folder=join(dir,'C')
  p.exportTask('C',folder)
  assert.deepEqual(readdirSync(folder).sort(),['contract.json','example.png'])
  assert.deepEqual(JSON.parse(readFileSync(join(folder,'contract.json'))),p.contract('C'))
  assert.throws(()=>p.exportTask('C',folder),/EEXIST/)
  assert.throws(()=>p.exportTask('eye-flower',join(dir,'private')),/artwork/)
  assert.deepEqual(readdirSync(dir),['C'])
  for(const k of ['toString','__proto__','../C'])assert.throws(()=>p.domain(k),/Unknown task/)
  assert.throws(()=>p.assertEnglish(String.raw`\u4e2d`),/English/)
  assert.throws(()=>p.assertEnglish('𠀀'),/English/)
})

test('all generation inputs match the English contracts and frozen previews', () => {
  let privateCount=0
  for(const name of Object.keys(p.tasks)){
    const d=p.domain(name),packet=p.contract(name)
    assert.equal(packet.design,name)
    p.assertEnglish(JSON.stringify(packet))
    assert.deepEqual(p.publicValue(d.nested,d.published_record),packet.example)
    if(Object.hasOwn(packet,'input'))JSON.parse(packet.input.split('Field definitions and legal input domain: ')[1])
    const ref=p.settings(name)
    if(ref.localAssets.length){
      assert.throws(()=>p.generationFiles(name),/artwork/)
      privateCount++
    }else{
      const files=p.generationFiles(name)
      assert.deepEqual(Object.keys(files),['contract.json','example.png'])
      assert.equal(sha(files['contract.json']),ref.contractSHA256)
      assert.equal(sha(files['example.png']),ref.imageSHA256)
      assert.deepEqual(JSON.parse(files['contract.json']),packet)
    }
    assert.equal(p.reference(name).designId,p.tasks[name].designId)
  }
  assert.equal(privateCount,3)
  for(const [a,b] of [['ovis','ovis-sea-level-threshold'],['lbsn-anonymization-degree','lbsn-anonymization-displacement']]){
    assert.equal(p.entry(a).source,p.entry(b).source)
    assert.notDeepEqual(p.contract(a),p.contract(b))
  }
  assert.match(p.entry('eigenvalue-wheel-surface').related[0],/surface\.js/)
})
