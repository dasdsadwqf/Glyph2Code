import {existsSync,globSync,mkdirSync,readFileSync,readdirSync,renameSync,writeFileSync} from 'node:fs'
import {isAbsolute,join,relative,sep} from 'node:path'
import {randomUUID} from 'node:crypto'
import {EvaluationSession,invalid} from './evaluate.mjs'
import {count,failure,heldout,loadTask,prepare,read,root,sha,taskIDs} from './inputs.mjs'
import {localArtwork,specs} from './rendering/assets.mjs'
import {kernel} from './scoring/kernel.mjs'

const known=new Set(taskIDs)
const archivedFailures=new Set(['format_error','no_draft','visible_budget','intermediate_format'])
const digest=value=>sha(JSON.stringify(value))
const fileDigest=path=>sha(readFileSync(path))

function inventory(submissions,tasks,failures){
  if(!Array.isArray(tasks)||!tasks.length)throw Error('Select at least one task')
  if(!failures||![Object.prototype,null].includes(Object.getPrototypeOf(failures)))
    throw Error('Specify failures as an object keyed by task ID')
  const selected=new Set()
  for(const task of tasks){
    if(!known.has(task))throw Error('Unknown task '+task)
    if(selected.has(task))throw Error('Duplicate task '+task)
    selected.add(task)
  }
  const files=new Map()
  function add(task,fields){
    if(!known.has(task))throw Error('Unknown task '+task)
    if(files.has(task))throw Error('Duplicate submission or failure for '+task)
    files.set(task,fields)
  }
  for(const entry of readdirSync(submissions,{withFileTypes:true})){
    const match=/^(.+)\.(vue|js)$/.exec(entry.name)
    if(!entry.isFile()||!match)throw Error('Expected only TASK.vue or TASK.js files. Found '+entry.name)
    add(match[1],{submission:entry.name})
  }
  for(const [task,reason] of Object.entries(failures)){
    if(!archivedFailures.has(reason))throw Error('Unknown archived failure for '+task)
    add(task,{reason})
  }
  const entries=tasks.map(task=>{
    const {submission,reason}=files.get(task)??{reason:'missing'}
    if(!submission)return {task,submission:null,sourceSHA256:null,reason}
    return {task,submission,sourceSHA256:fileDigest(join(submissions,submission)),designSHA256:digest(loadTask(task))}
  })
  return {entries,unselected:[...files.keys()].filter(t=>!selected.has(t)).sort()}
}

// Pin code, adapters, runtime and input-pack manifests. The ordinary evaluator
// checks the actual bundles and records. No submitted code or artwork is saved.
export function evaluatorDigest(){
  const {inputs,runtime}=JSON.parse(read('scripts/assets.json'))
  const files=globSync(['package-lock.json','benchmark/*.json',
    'evaluation/{batch,evaluate,inputs}.mjs','evaluation/scoring/*.{mjs,wasm}',
    'evaluation/rendering/*.{mjs,js,json,html}','evaluation/rendering/piccl/*.{mjs,js}'],
    {cwd:root}).filter(f=>!f.endsWith('.test.mjs')).sort()
  return digest({inputs,runtime,files:files.map(f=>[f,fileDigest(join(root,f))])})
}

export function writeJSON(path,value){
  const temp=path+'.'+randomUUID()+'.tmp'
  writeFileSync(temp,JSON.stringify(value,null,2)+'\n',{flag:'wx'})
  renameSync(temp,path)
}

export function initialize(output,manifest,resume){
  const path=join(output,'run.json')
  mkdirSync(output,{recursive:true})
  if(readdirSync(output).length){
    if(!resume)throw Error('Output is not empty. Use a new directory or --resume.')
    if(!existsSync(path)||digest(JSON.parse(readFileSync(path)))!==digest(manifest))
      throw Error('Run manifest missing or changed. Restore the original inputs and settings or use a new output directory.')
  }else writeJSON(path,manifest)
  mkdirSync(join(output,'tasks'),{recursive:true})
  return digest(manifest)
}

export function taskReport(row){
  const {loss,failed}=row
  const unit=x=>Number.isFinite(x)&&x>=0&&x<=1
  if(row.count!==count||!unit(row.score)||!Array.isArray(loss)||loss.length!==count||!loss.every(unit)||
     !Array.isArray(failed)||failed.some((i,k)=>!Number.isInteger(i)||i<0||i>=count||loss[i]!==failure||i<=failed[k-1]))
    throw Error('Invalid score or failure indices for '+row.task)
  if(!failed.length)return {...row,status:'complete'}
  const reason=row.reason??(row.compile_error?'compile_error':row.factory_error?'factory_error':'render_error')
  return {...row,status:failed.length===count?'no_image':'partial',reason}
}

export function summarize(rows){
  const totals={complete:0,partial:0,no_image:0,missing:0,unavailable:0}
  let sum=0
  const tasks=rows.map(({task,submission,status,score,reason,failed})=>{
    totals[status]++
    if(reason==='missing')totals.missing++
    if(status!=='unavailable')sum+=score
    return {task,submission,status,reason,score,failedCount:failed?.length??null}
  })
  const selected=tasks.length,available=selected-totals.unavailable
  const availableScore=available?sum/available:null
  return {selected,available,...totals,score:totals.unavailable?null:availableScore,availableScore,tasks}
}

function checkpoint(path,run,entry,session){
  const error='Invalid checkpoint for '+entry.task
  let saved
  try{saved=JSON.parse(readFileSync(path))}
  catch(cause){throw Error(error,{cause})}
  if(!saved||saved.task!==entry.task||saved.run!==run)throw Error(error)
  const {checksum,...row}=saved
  if(checksum!==digest(row))throw Error(error)
  if(row.browser)session.checkBrowser(row.browser)
  if(row.submission&&row.status!=='unavailable'){
    heldout(row.task)
    const task=loadTask(row.task)
    if(!task.meta.localAssets.length)prepare(task)
  }
  return row
}

// One flat directory per method. Archived generation failures have no source
// file. A missing private reference for a submitted task is never a model error.
export async function evaluateBatch({submissions,output,tasks=taskIDs,failures={},resume=false,artworkDir,
  channel,workers,depth,policy,reusePublic,onProgress}){
  if(!submissions||!output)throw Error('Specify submissions and output directories')
  const rel=relative(submissions,output)
  if(!isAbsolute(rel)&&!rel.startsWith('..'+sep)&&rel!=='..')
    throw Error('Keep the output directory outside the submissions directory')
  const {entries,unselected}=inventory(submissions,tasks,failures)
  const session=new EvaluationSession({channel,workers,depth,policy,reusePublic})
  const settings={channel:session.config.channel,workers:session.max,depth:session.depth,policy:session.policy,
    reusePublic:session.share,kernel:kernel.backend,node:process.version,platform:process.platform,arch:process.arch}
  const evaluatorSHA256=evaluatorDigest()
  const run=initialize(output,{version:1,settings,evaluatorSHA256,entries},resume)
  const results=new Map(),jobs=[]
  const path=task=>join(output,'tasks',task+'.json')
  let reused=0
  function save(entry,result){
    const row={...entry,...result,run}
    writeJSON(path(entry.task),{...row,checksum:digest(row)})
    results.set(entry.task,row)
    onProgress?.(results.size,entries.length)
  }
  async function flush(){
    if(!jobs.length)return
    const rows=await session.scoreMany(jobs.map(({task,submission,sourceSHA256})=>({
      task,path:join(submissions,submission),piccl:submission.endsWith('.js'),sourceSHA256
    })))
    for(const [i,entry] of jobs.entries()){
      if(rows[i]?.task!==entry.task)throw Error('Batch result order mismatch')
      save(entry,taskReport(rows[i]))
    }
    jobs.length=0
  }
  try{
    // Check resumed browser identity before accepting a new score for any task.
    for(const entry of entries){
      const file=path(entry.task)
      if(resume&&existsSync(file)){
        const row=checkpoint(file,run,entry,session)
        if(row.status!=='unavailable'){
          results.set(entry.task,row)
          reused++
        }
      }
    }
    for(const entry of entries){
      const {task,submission,reason}=entry
      if(results.has(task))continue
      if(!submission){
        save(entry,taskReport(invalid(task,count,{reason})))
        continue
      }
      const keys=loadTask(task).meta.localAssets
      if(keys.length){
        if(!artworkDir||keys.some(k=>!existsSync(join(artworkDir,specs[k].pdf+'.pdf')))){
          save(entry,{status:'unavailable',reason:'missing_artwork',count,score:null,loss:null,failed:null,browser:null})
          continue
        }
        Object.assign(session.artwork,await localArtwork(artworkDir,[task]))
      }
      jobs.push(entry)
      if(jobs.length===session.depth)await flush()
    }
    await flush()
    if(digest(inventory(submissions,tasks,failures))!==digest({entries,unselected}))
      throw Error('Submission directory changed during evaluation')
    if(evaluatorSHA256!==evaluatorDigest())throw Error('Evaluator changed during evaluation')
    const summary={run,settings,browser:session.browser??null,reused,unselected,...summarize(tasks.map(t=>results.get(t)))}
    writeJSON(join(output,'summary.json'),summary)
    return summary
  }finally{await session.close()}
}
