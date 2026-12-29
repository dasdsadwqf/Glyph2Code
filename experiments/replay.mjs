// Offline replay of the archived English submissions. Explicitly opt in to
// executing model code. The original loss array is only used for comparisons.
import assert from 'node:assert/strict'
import {existsSync,readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'
import {parseArgs} from 'node:util'
import {taskIDs,heldout,sha,root,loadTask,count,prepare} from '../evaluation/inputs.mjs'
import {EvaluationSession,invalid} from '../evaluation/evaluate.mjs'
import {evaluatorDigest,initialize,taskReport,writeJSON} from '../evaluation/batch.mjs'
import {localArtwork} from '../evaluation/rendering/assets.mjs'
import {kernel} from '../evaluation/scoring/kernel.mjs'
import {englishDir,loadArchive,readJson,writeFiles,cells,score} from './analysis/archive.mjs'
import {manifest,verifyRun,openSources,filename,modelIds,methodIds} from './analysis/submissions.mjs'
import {fromRows,probeRecords} from './analysis/replay-results.mjs'
import {diagnose} from './analysis/diagnose.mjs'
import {report} from './reproduce.mjs'
import {samplingReport} from './analysis/check_sampling.mjs'

const select=(text,items)=>{
  if(text===undefined||text==='all')return items
  const keys=text.split(',')
  const chosen=items.filter(k=>keys.includes(k))
  if(chosen.length!==keys.length)throw Error('Unknown or duplicate selection')
  return chosen
}
const digest=data=>sha(JSON.stringify(data))
export const taskHashes=tasks=>Object.fromEntries(tasks.map(t=>[t,digest(loadTask(t))]))
export function readCheckpoints(tasks,path,run,session){
  const saved=new Map()
  for(const t of tasks)if(existsSync(path(t))){
    const {checksum,...data}=readJson(path(t))
    if(data.run!==run||data.task!==t||checksum!==digest(data))throw Error('Invalid checkpoint '+t)
    if(data.browser)session.checkBrowser(data.browser)
    saved.set(t,data.rows)
  }
  return saved
}
const decision=(r)=>r.compile_error?'compile_error':r.factory_error?'factory_error':r.failed.length?'runtime':'ok'
async function render(session,task,jobs,probes,files){
  const temp=mkdtempSync(join(tmpdir(),'glyph2code-replay-'))
  try{
    const requests=jobs.map(({model,method,status,sha256},i)=>{
      const piccl=method==='piccl'
      const path=sha256?join(temp,i+(piccl?'.js':'.vue')):null
      if(path)writeFileSync(path,files[filename(model,method,task)],{flag:'wx'})
      return {task,path,piccl,sourceSHA256:sha256,decision:status}
    })
    const actual=await session.scoreMany(requests.filter(j=>j.path))
    const rows=requests.map((req,i)=>{
      const result=taskReport(req.path?actual.shift():invalid(task,count,{reason:req.decision}))
      if(req.path)req.decision=decision(result)
      const {loss,failed}=result
      return {task,model:jobs[i].model,method:jobs[i].method,decision:req.decision,
        score:score(loss),loss,failed}
    })
    const diagnostic=await diagnose(session,task,requests,probes)
    return rows.map((r,i)=>({...r,public:diagnostic[i].public,diagnostic:diagnostic[i].score,probeLoss:diagnostic[i].loss}))
  }finally{rmSync(temp,{force:true,recursive:true})}
}

async function main(){
  const str={type:'string'},bool={type:'boolean'}
  const {values:v}=parseArgs({options:{archive:str,output:str,render:bool,tasks:str,model:str,method:str,
    workers:str,channel:str,'artwork-dir':str,resume:bool,help:bool}})
  if(v.help){
    console.log('npm run replay -- [--archive ZIP] [--render --output DIR [--tasks C,D] [--model ID] [--method ID] [--workers 4] [--artwork-dir DIR] [--resume]]')
    return
  }
  if(v.render&&!v.output)throw Error('Use --output DIR for a new run')
  const tasks=select(v.tasks,taskIDs),models=select(v.model,modelIds),methods=select(v.method,methodIds)
  const path=v.archive??join(root,'artifacts',manifest.archive.file)
  if(!existsSync(path))throw Error('Supply --archive '+manifest.archive.file+' from the matching offline distribution')
  const baseline=loadArchive(englishDir)
  const metrics=verifyRun(baseline)
  const files=openSources(readFileSync(path))
  if(!v.render){console.log(JSON.stringify(metrics));return}
  const output=resolve(v.output),probes=probeRecords()
  const session=new EvaluationSession({channel:v.channel,workers:Number(v.workers??4)})
  const mapping=models.flatMap(model=>methods.map(method=>({model,method})))
  const code=()=>digest([evaluatorDigest(),...['replay.mjs','analysis/diagnose.mjs','analysis/replay-results.mjs',
    'analysis/archive.mjs','analysis/submissions.mjs'].map(name=>sha(readFileSync(join(import.meta.dirname,name))))])
  const evaluator=code(),designSHA256=taskHashes(tasks)
  const run=initialize(output,{mode:'english-replay',models,methods,tasks,designSHA256,source:manifest.archive.sha256,
    inventory:digest(manifest),probes:digest(probes),evaluator,platform:process.platform,arch:process.arch,
    node:process.version,channel:session.config.channel,kernel:kernel.backend,workers:session.max},v.resume)
  const records=[],totals={selected:tasks.length*mapping.length,reusedTasks:0,complete:0,partial:0,noImage:0,
    changedFailures:0,maxErrorDelta:0,maxDiagnosticDelta:0}
  // Check private prerequisites before committing long-running browser work.
  for(const t of tasks){
    const cfg=manifest.tasks[t]
    if(!mapping.some(({model,method})=>cfg.submissions[model][method].sha256))continue
    const task=loadTask(t)
    if(task.meta.localAssets.length){
      if(!v['artwork-dir'])throw Error('Missing --artwork-dir for '+t+'. No substitution made.')
      Object.assign(session.artwork,await localArtwork(v['artwork-dir'],[t]))
    }
  }
  try{
    const destination=t=>join(output,'tasks',t+'.json')
    const saved=v.resume?readCheckpoints(tasks,destination,run,session):new Map()
    for(const t of tasks){
      const cfg=manifest.tasks[t],jobs=mapping.map(x=>({...x,...cfg.submissions[x.model][x.method]}))
      assert.equal(sha(JSON.stringify(heldout(t))),cfg.drawSHA256,'Input mismatch for '+t)
      if(jobs.some(j=>j.sha256))prepare(loadTask(t),session.artwork)
      const file=destination(t)
      let rows
      if(saved.has(t)){
        rows=saved.get(t)
        totals.reusedTasks++
      }else{
        rows=await render(session,t,jobs,probes[t],files)
        assert.equal(digest(loadTask(t)),designSHA256[t],'Design changed during replay for '+t)
        const data={run,task:t,browser:session.browser??null,rows}
        writeJSON(file,{...data,checksum:digest(data)})
      }
      assert.equal(rows.length,jobs.length)
      for(const [j,row] of rows.entries()){
        const {model,method}=jobs[j]
        assert.deepEqual([row.task,row.model,row.method],[t,model,method])
        const i=taskIDs.indexOf(t)*cells+modelIds.indexOf(model)*methodIds.length+methodIds.indexOf(method)
        const bad=new Set(row.failed)
        totals[!bad.size?'complete':bad.size===count?'noImage':'partial']++
        for(let k=0;k<count;k++)totals.changedFailures+=Number(Number(bad.has(k))!==baseline.failed[i*count+k])
        totals.maxErrorDelta=Math.max(totals.maxErrorDelta,Math.abs(row.score-baseline.scores[i]))
        totals.maxDiagnosticDelta=Math.max(totals.maxDiagnosticDelta,Math.abs(row.diagnostic-baseline.old[i]))
        records.push(row)
      }
      console.error(t,records.length+'/'+totals.selected)
    }
    if(evaluator!==code())throw Error('Evaluator changed during replay')
    assert.deepEqual(taskHashes(tasks),designSHA256,'Design changed during replay')
    if(records.length===metrics.configurations){
      const fresh=fromRows(baseline,records)
      const out=report(fresh)
      out['sampling.json']=JSON.stringify(samplingReport(fresh).details,null,2)
      writeFiles(output,out)
    }
    totals.meanError=records.reduce((sum,r)=>sum+r.score,0)/records.length
    totals.browser=session.browser??null
    writeJSON(join(output,'replay.json'),totals)
    console.log(JSON.stringify(totals))
  }finally{await session.close()}
}
if(import.meta.main)main().catch(e=>{console.error(e.message);process.exitCode=1})
