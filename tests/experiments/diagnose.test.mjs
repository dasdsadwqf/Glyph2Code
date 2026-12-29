import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempDisposableSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {EvaluationSession} from '../../evaluation/evaluate.mjs'
import {heldout,loadTask,root} from '../../evaluation/inputs.mjs'
import {kernel} from '../../evaluation/scoring/kernel.mjs'
import {diagnose} from '../../experiments/analysis/diagnose.mjs'

const name='C',example=loadTask(name).example
const good=join(root,'examples/smartadp/Complete.vue')
const probes={name,ids:['first','second'],records:[example,{...example,speed:0.2}]}

test('fixed failures keep the original slots without reading or rendering submissions',async()=>{
  const session=new EvaluationSession({workers:1})
  try {
    const jobs=[{path:null},{path:'missing.vue',decision:'compile_error'},
      {path:'missing.js',piccl:true,decision:'factory_error'}]
    const rows=await diagnose(session,name,jobs,probes)
    assert.deepEqual(rows,jobs.map(()=>({public:null,score:1,loss:[1,1]})))
    assert.equal(session.lanes.length,0)
  } finally {await session.close()}
})

test('diagnostics reject mismatched probes and changed submission code',async()=>{
  const session=new EvaluationSession({workers:1})
  try {
    for(const invalid of [{name:'D'},{ids:['missing']},{ids:['x','x']},{ids:['public','x']},
      {ids:[],records:[]},{ids:Array.from({length:129},(_,i)=>String(i)),records:Array(129).fill(example)}]){
      await assert.rejects(diagnose(session,name,[{path:null}],{...probes,...invalid}),/Invalid diagnostic/)
    }
    await assert.rejects(diagnose(session,name,[{path:good,sourceSHA256:'changed'}],probes),/Submission changed/)
  } finally {await session.close()}
})

test('diagnostics keep one probe group, score public separately and leave ordinary draws intact',
  {skip:process.env.GLYPH_RENDER_TEST!=='1'},async()=>{
  const session=new EvaluationSession({workers:1})
  try {
    const before=await session.score(name,good,{count:17})
    const records=[...heldout(name).slice(0,17),example]
    const ids=records.map((_,i)=>String(i))
    const jobs=[{path:good},{path:null},{path:join(root,'examples/smartadp/Incomplete.vue')}]
    const [first,missing,last]=await diagnose(session,name,jobs,{name,records,ids})
    assert.deepEqual(first.loss.slice(0,17),before.loss)
    assert.equal(first.public,first.loss[17])
    assert.equal(first.score,kernel.aggregate(first.loss,8))
    assert.deepEqual(missing,{public:null,score:1,loss:Array(18).fill(1)})
    assert.ok(first.score<last.score)
    assert.equal(last.public,last.loss[17])
    assert.equal(session.stats.publicPages,3)
    assert.equal(session.stats.referencePages,3)
    assert.equal(session.stats.submissionPages,4)
    assert.equal(session.stats.hits,19)
    assert.deepEqual(await session.score(name,good,{count:17}),before)
    assert.equal(session.stats.hits,36)
  } finally {await session.close()}
})

test('a failed public PiCCL frame is null and does not discard later probes',
  {skip:process.env.GLYPH_RENDER_TEST!=='1'},async()=>{
  using dir=mkdtempDisposableSync(join(tmpdir(),'g2c-diag-'))
  const path=join(dir.path,'partial.js')
  writeFileSync(path,`function build(P,record) {
    if (record.speed > 0.5) throw Error('Unsupported speed')
    return [new P.Rect({x:56,y:56,width:144,height:144,fill:'#f47c34'})]
  }`)
  const session=new EvaluationSession({workers:1})
  try {
    const [row]=await diagnose(session,name,[{path,piccl:true,decision:'runtime'}],probes)
    assert.equal(row.public,null)
    assert.equal(row.loss[0],1)
    assert.ok(row.loss[1]<1)
    assert.equal(row.score,kernel.aggregate(row.loss,8))
  } finally {await session.close()}
})
