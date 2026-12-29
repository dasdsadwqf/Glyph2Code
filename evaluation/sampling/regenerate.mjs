// Draw from the published law. No browser, provider or installed input pack is used.
import {availableParallelism} from 'node:os'
import {Worker,isMainThread,workerData,parentPort} from 'node:worker_threads'
import {parseArgs,isDeepStrictEqual} from 'node:util'
import {sha} from '../inputs.mjs'
import * as protocol from '../protocol.mjs'
import {sample,serialize} from './sampler.mjs'

export {sample,protocol}
export const defaultWorkers=Math.min(4,availableParallelism())
export function draw(design,index,seed=protocol.sampling.seed){
  return sample(design,{...protocol.sampling,seed},[index])[0]
}
export function records(design){
  const rows=sample(design,protocol.sampling)
  const check=protocol.drawChecks()[design.design]
  if(sha(serialize(design,rows,{canonical:true}))!==check?.sha256)
    throw Error('Draw mismatch: '+design.design)
  return rows
}
function makeTask(name,exportProps){
  const d=protocol.domain(name),rows=records(d)
  const distinct=new Set(rows.map(row=>JSON.stringify(row))).size
  if(distinct!==protocol.drawChecks()[name].distinct)throw Error('Distinct count mismatch: '+name)
  const result={name,distinct,count:rows.length}
  if(exportProps){
    if(rows.some(row=>isDeepStrictEqual(row,d.published_record)))throw Error('Public draw: '+name)
    result.body=serialize(d,rows,{publicValue:protocol.publicValue})+'\n'
  }
  return result
}

export function allTasks(){
  const names=Object.keys(protocol.tasks)
  if(!isDeepStrictEqual(new Set(names),new Set(Object.keys(protocol.drawChecks()))))
    throw Error('Unmatched task and digest keys')
  return names
}

// One message per task. Each worker owns its complete ordered input sequence.
export async function runTasks(names,workers=defaultWorkers,exportProps=false,onRecord=null){
  if(!Number.isSafeInteger(workers)||workers<1)throw Error('workers must be positive')
  const output=Array(names.length)
  function accept(i,result){
    onRecord?.(result)
    if(onRecord)delete result.body
    output[i]=result
  }
  if(workers===1){
    names.forEach((name,i)=>accept(i,makeTask(name,exportProps)))
    return output
  }
  const pool=[]
  let cursor=0,finished=false
  try{
    await Promise.all(Array.from({length:Math.min(names.length,workers)},()=>new Promise((resolve,reject)=>{
      const worker=new Worker(new URL(import.meta.url),
        {execArgv:[],workerData:{sampleTask:true,exportProps}})
      pool.push(worker)
      let index
      function next(){
        if(cursor===names.length)return resolve()
        index=cursor++
        worker.postMessage(names[index])
      }
      worker.once('error',reject)
      worker.once('exit',code=>{if(!finished)reject(Error('Unexpected sampling worker exit: '+code))})
      worker.on('message',result=>{
        if(finished)return
        try{
          if(result.name!==names[index])throw Error('Worker task mismatch')
          accept(index,result)
          next()
        }catch(e){reject(e)}
      })
      next()
    })))
  }finally{
    finished=true
    await Promise.all(pool.map(w=>w.terminate()))
  }
  return output
}
if(!isMainThread&&workerData?.sampleTask){
  parentPort.on('message',name=>parentPort.postMessage(makeTask(name,workerData.exportProps)))
}else if(import.meta.main){
  const {values}=parseArgs({options:{workers:{type:'string'}}})
  const results=await runTasks(allTasks(),Number(values.workers??defaultWorkers))
  console.log(results.length,'ordered task digests match,',results.reduce((s,r)=>s+r.count,0),'draws,',
              results.reduce((s,r)=>s+r.distinct,0),'distinct within tasks.')
}
