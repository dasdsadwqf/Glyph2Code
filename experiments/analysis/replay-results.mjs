import {readFileSync} from 'node:fs'
import {join} from 'node:path'
import {gunzipSync} from 'node:zlib'
import assert from 'node:assert/strict'
import {cells,englishDir,samples,score} from './archive.mjs'
import {methodIds,modelIds} from './submissions.mjs'
import {sha} from '../../evaluation/inputs.mjs'

function pinned(name,digest){
  const bytes=readFileSync(join(englishDir,name))
  assert.equal(sha(bytes),digest,'Invalid '+name)
  return JSON.parse(name.endsWith('.gz')?gunzipSync(bytes):bytes)
}
export const probeRecords=()=>pinned('probes.json','0101bf1be54f82571cdd1942a6c06e496177c5c2b58a100f37951d86a595e38e')
export const probeLosses=()=>pinned('probe-losses.json.gz','d549bc21c9c9046773dd4a3ae6e323f1249ccc8ad9908a49faeb093b1c33949e')
export function verifyProbes(archive){
  const inputs=probeRecords()
  const records=probeLosses()
  let i=0,total=0
  for(const task of archive.task){
    const {name,ids,records:values}=inputs[task]
    assert.equal(name,task)
    assert.equal(values.length,ids.length)
    assert.equal(records[task].loss.length,cells)
    for(const loss of records[task].loss){
      assert.equal(loss.length,ids.length)
      assert.ok(Math.abs(score(loss)-archive.old[i++])<1e-12,task)
      total+=loss.length
    }
  }
  return total
}

const unit=x=>Number.isFinite(x)&&x>=0&&x<=1
// Only the experimental design is reused. Outcomes in this object come
// entirely from the new rendering run, including diagnostic comparisons.
export function fromRows({task,groups,units,distinct,seen},rows){
  const n=task.length*cells
  const floats=()=>new Float64Array(n),flags=()=>new Uint8Array(n)
  const out={task,groups,units,distinct,seen,historical:false,rendered:true,
    scores:floats(),public:floats(),old:floats(),ok:flags(),fixed:flags(),none:flags(),
    loss:new Float64Array(n*samples),failed:new Uint8Array(n*samples)}
  let i=0
  for(const r of rows){
    assert.ok(i<n&&r.task===task[Math.floor(i/cells)]&&
      r.model===modelIds[Math.floor(i%cells/methodIds.length)]&&r.method===methodIds[i%methodIds.length],
      'Unexpected row order at '+i)
    assert.ok(r.loss.length===samples&&r.loss.every(unit),'Invalid draw')
    assert.ok((r.public===null||unit(r.public))&&unit(r.diagnostic),'Invalid probe score')
    out.loss.set(r.loss,i*samples)
    for(const j of r.failed){
      assert.ok(Number.isInteger(j)&&j>=0&&j<samples&&r.loss[j]===1&&!out.failed[i*samples+j],'Invalid failure index')
      out.failed[i*samples+j]=1
    }
    out.ok[i]=Number(!r.failed.length)
    out.none[i]=Number(r.failed.length===samples)
    out.fixed[i]=Number(!['ok','runtime'].includes(r.decision))
    assert.ok(!out.fixed[i]||out.none[i],'Fixed failure cannot have images')
    assert.equal(r.decision==='ok',!r.failed.length)
    out.public[i]=r.public??NaN
    out.old[i]=r.diagnostic
    out.scores[i++]=score(r.loss)
  }
  assert.equal(i,n,'Incomplete run')
  return out
}

function comparable(name,text){
  if(name.endsWith('.json'))return JSON.parse(text)
  if(name.endsWith('.csv'))return text.trimEnd().split(/\r?\n/).map(line=>
    line.split(',').map(s=>s.trim()!==''&&Number.isFinite(Number(s))?Number(s):s))
  return text.replaceAll('\r\n','\n')
}
function check(actual,expected,label){
  const msg=label+' differs from the paper archive'
  if(expected&&typeof expected==='object'){
    assert.ok(actual&&typeof actual==='object'&&Array.isArray(expected)===Array.isArray(actual),msg)
    assert.deepEqual(Object.keys(actual),Object.keys(expected),msg)
    for(const k of Object.keys(expected))check(actual[k],expected[k],label+'/'+k)
  }else if(typeof expected==='number'&&!Number.isInteger(expected)){
    assert.ok(typeof actual==='number'&&Math.abs(actual-expected)<1e-12,msg)
  }else assert.equal(actual,expected,msg)
}
export function compareFiles(files){
  const names=['figure4.csv','table3.csv','table4.csv','bars.tex','intervals.tex','strategy-total.tex','summary.json','sampling.json']
  for(const name of names){
    assert.ok(Object.hasOwn(files,name),'Missing '+name)
    check(comparable(name,files[name]),comparable(name,readFileSync(join(englishDir,'expected',name),'utf8')),name)
  }
  return names.length
}
