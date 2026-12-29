import { Dispatch } from './rendering/dispatch.mjs'
import {browserChannel} from '../scripts/browser.mjs'
import { Worker } from 'node:worker_threads'
import { readFileSync,writeFileSync } from 'node:fs'
import { basename,join } from 'node:path'
import { parseArgs } from 'node:util'
import { crc32,deflateSync } from 'node:zlib'
import { root, group, sha, count as samples, failure, lambda, loadTask, legacy, prepare, heldout } from './inputs.mjs'
import { kernel } from './scoring/kernel.mjs'
import { renderingMode, useEdits, canShare } from './rendering/groups.mjs'
export {useEdits}
const backend={renderer:'direct-rgba-v1',kernel:kernel.backend}

export function combine(task,count,parts){
  const loss=[],failed=[]
  for(const part of parts.slice().sort((a,b)=>a.start-b.start)){
    if(part.start!==loss.length || part.loss.length!==Math.min(group,count-part.start))
      throw Error('Missing or duplicate group')
    loss.push(...part.loss)
    for(const i of part.failed){
      if(!Number.isInteger(i)||i<0||i>=part.loss.length||part.loss[i]!==failure)
        throw Error('Invalid failure index')
      failed.push(part.start+i)
    }
  }
  if(loss.length!==count)throw Error('Incomplete groups')
  return {task,count,score:kernel.aggregate(loss,lambda),loss,failed}
}

// A worker has exactly one pending job. Only completed reference buffers are shared.
class Endpoint {
  constructor(module,opts){
    this.worker=new Worker(new URL(module,import.meta.url),{workerData:opts,execArgv:[]})
    this.worker.on('message',message=>{
      const job=this.pending
      this.pending=null
      if(message.error)job.reject(Object.assign(Error(message.error),{stack:message.stack}))
      else job.resolve(message.result??message)
    })
    this.worker.on('error',error=>this.fail(error))
    this.worker.on('exit',code=>this.fail(Error('Worker exited: '+code)))
  }
  fail(error){
    this.dead=error
    this.pending?.reject(error)
    this.pending=null
  }
  async send(data){
    if(this.dead)throw this.dead
    if(this.pending)throw Error('Busy worker')
    return new Promise((resolve,reject)=>{
      this.pending={resolve,reject}
      try {this.worker.postMessage(data)}catch(e){this.fail(e)}
    })
  }
  async close(){
    try {if(!this.dead)await this.send({kind:'close'})}
    finally {await this.worker.terminate()}
  }
}
function settings(task){
  return {inline:task.meta.inlineImages,nested:task.nested}
}
function reference(task,artwork,example=false){
  const {payload,key,code}=prepare(task,artwork,example)
  const {name,semantic,spec}=task
  return {key,payload,refCode:code,refMode:{name,semantic,spec},options:settings(task)}
}
export function invalid(task,count,why){
  return {task,count,score:failure,loss:Array(count).fill(failure),
    failed:Array.from({length:count},(_,i)=>i),browser:null,...backend,...why}
}
async function settle(promises){
  const results=await Promise.allSettled(promises)
  const error=results.find(r=>r.status==='rejected')
  if(error)throw error.reason
  return results.map(r=>r.value)
}

export class EvaluationSession {
  constructor({channel=browserChannel(),workers=4,artwork={},reusePublic=true,batch=true,trace=false,depth=2,policy='steal'}={}){
    if(!Number.isInteger(workers)||workers<1||workers>8||!['msedge','chromium'].includes(channel))throw Error('Invalid workers or channel')
    if(![1,2].includes(depth)||!['static','queue','steal'].includes(policy))throw Error('Invalid depth or policy')
    this.depth=depth
    this.policy=policy
    this.config={channel,batch,trace}
    this.max=workers
    this.artwork=artwork
    this.share=reusePublic
    this.lanes=[]
    this.stats={referencePages:0,submissionPages:0,publicPages:0,transfers:0,hits:0}
    this.queue=Promise.resolve()
  }
  enqueue(fn){
    if(this.closed)return Promise.reject(Error('Closed evaluation session'))
    const pending=this.queue.then(fn)
    this.queue=pending.catch(()=>{})
    return pending
  }
  async compile(source){
    if(!this.compiler||this.compiler.dead)this.compiler=new Endpoint('./rendering/compile.mjs')
    let timer
    try {
      return await Promise.race([this.compiler.send(source),new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(Error('Compiler timed out')),30000)
      })])
    }catch(error){
      await this.compiler.worker.terminate()
      this.compiler=null
      throw error
    }finally{clearTimeout(timer)}
  }
  async workers(n){
    const wanted=Math.min(n,this.max)
    if(this.lanes.some(l=>l.dead)){this.cache=null;this.key=null}
    for(let i=0;i<wanted;i++){
      if(!this.lanes[i]||this.lanes[i].dead)this.lanes[i]=new Endpoint('./rendering/lane.mjs',this.config)
    }
    return this.lanes.slice(0,wanted)
  }
  checkBrowser(browser){
    this.browser??=browser
    if(!browser||browser!==this.browser)throw Error('Browser version mismatch. Start a new session.')
  }
  collect(reply){
    this.checkBrowser(reply.browser)
    for(const k of Object.keys(this.stats))this.stats[k]+=reply.stats[k]
    return reply
  }

  score(task,path,opts={}){
    return this.scoreMany([{...opts,task,path}]).then(([result])=>result)
  }
  scoreMany(requests){
    return this.enqueue(()=>this.runBatch(requests))
  }
  async runBatch(requests){
    if(!requests.length)return []
    const sizes=requests.map(({count=samples})=>{
      if(!Number.isInteger(count)||count<1||count>samples)throw Error('Invalid sample count')
      return Math.ceil(count/group)
    })
    const lanes=await this.workers(sizes.reduce((a,b)=>Math.max(a,b),Math.min(this.depth,requests.length)))
    const dispatch=new Dispatch(lanes,this.policy,r=>this.collect(r))
    const start=performance.now()
    const pending=new Set(),results=[]
    let fault
    const launch=(job,index)=>{
      const p=this.submit(dispatch,job).then(row=>{results[index]=row},e=>{fault??=e})
      pending.add(p)
      p.then(()=>pending.delete(p))
    }
    try {
      for(const [i,req] of requests.entries()){
        if(pending.size>=this.depth)await Promise.race(pending)
        if(fault)break
        const {task:name,path,count=samples,piccl=false,reusePublic=this.share}=req
        const task=loadTask(name)
        const records=heldout(name).slice(0,count)
        const bytes=readFileSync(path)
        if(req.sourceSHA256!==undefined&&sha(bytes)!==req.sourceSHA256)throw Error('Submission changed for '+name)
        const source=bytes.toString('utf8').replace(/^\uFEFF/,'')
        dispatch.updateClock()
        dispatch.compiling=true
        const compiled=piccl?{code:source}:await this.compile(source)
        dispatch.updateClock()
        dispatch.compiling=false
        if(fault)break
        if(compiled.compile_error){
          results[i]=invalid(name,count,compiled)
          continue
        }
        const ref=reference(task,this.artwork)
        // Only consecutive submissions may retain a design. An in-flight
        // prior design keeps its own entry alive until its final group ends.
        if(this.key!==ref.key){this.key=ref.key;this.cache=new Map()}
        launch({task,records,source,count,piccl,reusePublic,ref,code:compiled.code,cache:this.cache},i)
      }
    }finally{
      await Promise.all(pending)
      this.timing={...dispatch.metrics,elapsedMs:performance.now()-start}
    }
    if(fault)throw fault
    return results
  }
  async submit(dispatch,{task,records,source,count,piccl,reusePublic,ref,code,cache}){
    const {name}=task
    const mode=renderingMode(task,source,piccl)
    const args=input=>({record:piccl?input:legacy(task,input,input===task.example),options:task.options})
    const submission={key:ref.key,mode,code,example:args(task.example),options:ref.options}
    const parts=[]
    for(let start=0;start<count;start+=group){
      const rows=records.slice(start,start+group)
      const part={start,records:rows.map(x=>legacy(task,x)),submitted:rows.map(args)}
      const pin=sha(JSON.stringify(part.records))
      let slot=cache.get(start)
      if(slot?.pin!==pin){
        slot={pin,owner:(start/group)%dispatch.lanes.length}
        cache.set(start,slot)
      }
      if(slot.owner>=dispatch.lanes.length)slot.owner=(start/group)%dispatch.lanes.length
      parts.push({part,slot})
    }
    try {
      if(reusePublic && canShare(source)){
        const reply=await dispatch.send({...submission,kind:'public'})
        const probe=reply.probe
        if(probe.evidence.timedOut)parts[0].part.probe=probe
        else submission.publicProbe=probe
      }
      const ends=[]
      const replies=await settle(parts.map(async({part,slot})=>{
        const reply=await dispatch.send({...ref,...submission,kind:'score',parts:[part]},slot)
        ends.push(performance.now())
        return reply
      }))
      dispatch.metrics.completionSpreadMs.push(ends.at(-1)-ends[0])
      const row=combine(name,count,replies.flatMap(r=>r.parts))
      if(this.config.trace){
        row.refs=replies.flatMap(r=>r.refs)
        row.gens=replies.flatMap(r=>r.gens)
      }
      return {...row,browser:replies[0].browser,...backend}
    }catch(error){
      if(piccl&&error.message==='Invalid PiCCL factory')return invalid(name,count,{factory_error:error.message})
      throw error
    }
  }
  render(name,{example=false,indices=[0],image=true}={}){
    return this.enqueue(async()=>{
      const task=loadTask(name)
      const ref=reference(task,this.artwork,example)
      if(!indices.length||indices.length>group||indices.some(i=>!Number.isInteger(i)||i<0||i>=samples))throw Error('Invalid indices')
      const [lane]=await this.workers(1)
      const rows=example?null:heldout(name)
      const request=example?{kind:'example',record:legacy(task,task.example,true)}:
        {kind:'reference',records:indices.map(i=>legacy(task,rows[i])),image}
      return this.collect(await lane.send({...ref,...request}))
    })
  }
  async close(){
    if(this.closed)return
    this.closed=true
    await this.queue
    this.cache=null
    await settle([...this.lanes.map(l=>l.close()),this.compiler?.worker.terminate()])
  }
}

function png(rgba){
  const u32=v=>{const bytes=Buffer.alloc(4);bytes.writeUInt32BE(v);return bytes}
  const chunk=(tag,body)=>{
    const data=Buffer.concat([Buffer.from(tag),body])
    return Buffer.concat([u32(body.length),data,u32(crc32(data))])
  }
  const lines=Buffer.alloc(4097*1024)
  for(let y=0;y<1024;y++)lines.set(rgba.subarray(4096*y,4096*y+4096),4097*y+1)
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),
    chunk('IHDR',Buffer.concat([u32(1024),u32(1024),Buffer.from([8,6,0,0,0])])),
    chunk('IDAT',deflateSync(lines)),chunk('IEND',Buffer.alloc(0))])
}
async function main(){
  const str={type:'string'},bool={type:'boolean'},files={...str,multiple:true}
  const demo=process.argv.length===2
  const example=file=>join(root,'examples','smartadp',file+'.vue')
  const args=demo?['C','--vue',example('Complete'),'--vue',example('Incomplete')]:process.argv.slice(2)
  const {values:v,positionals,tokens}=parseArgs({args,allowPositionals:true,tokens:true,options:{
    vue:files,piccl:files,example:str,reference:str,index:str,draws:bool,workers:str,count:str,
    submissions:str,output:str,tasks:str,resume:bool,
    depth:str,policy:str,channel:str,'artwork-stdin':bool,'artwork-dir':str,'repeat-public':bool,help:bool}})
  const usage='node evaluation/evaluate.mjs TASK (--vue file.vue ... | --piccl factory.js ... | --draws | --example out.png | --reference out.png) [--index 0] [--count 128] [--workers 4] [--depth 1|2] [--policy static|queue|steal] [--channel msedge|chromium] [--artwork-stdin | --artwork-dir DIR] [--repeat-public]\n'+
    'npm run evaluate -- --submissions DIR --output DIR [--tasks C,D] [--resume] [--artwork-dir DIR] [--workers 4] [--depth 1|2] [--policy static|queue|steal] [--channel msedge|chromium] [--repeat-public]'
  if(v.help){console.log(usage);return}
  const settings={channel:v.channel,workers:Number(v.workers??4),depth:Number(v.depth??2),policy:v.policy,reusePublic:!v['repeat-public']}
  if(['submissions','output','tasks','resume'].some(k=>Object.hasOwn(v,k))){
    if(!v.submissions||!v.output||positionals.length)throw Error(usage)
    const seen=new Set()
    for(const {name} of tokens){
      if(seen.has(name))throw Error('Duplicate option --'+name)
      seen.add(name)
      if(['vue','piccl','draws','index','reference','example','count','artwork-stdin'].includes(name))
        throw Error('Cannot combine --'+name+' with --submissions')
    }
    const {evaluateBatch}=await import('./batch.mjs')
    const {tasks,...summary}=await evaluateBatch({...settings,submissions:v.submissions,output:v.output,
      tasks:v.tasks?.split(',').map(x=>x.trim()),resume:v.resume,artworkDir:v['artwork-dir'],
      onProgress(done,total){if(done%10===0)console.error('Saved '+done+'/'+total+' tasks')}})
    console.log(JSON.stringify({...summary,report:join(v.output,'summary.json')},null,2))
    if(summary.unavailable){
      console.error('Missing private artwork. Add --artwork-dir DIR --resume to score unavailable tasks.')
      process.exitCode=2
    }
    return
  }
  if(positionals.length!==1||[v.vue,v.piccl,v.example,v.reference,v.draws].filter(Boolean).length!==1)throw Error(usage)
  const [name]=positionals
  if(v.draws){console.log(JSON.stringify(heldout(name)));return}
  if(v['artwork-stdin']&&v['artwork-dir'])throw Error('Choose one artwork source')
  const artwork=v['artwork-dir']?await (await import('./rendering/assets.mjs')).localArtwork(v['artwork-dir'],[name]):
    v['artwork-stdin']?JSON.parse(readFileSync(0,'utf8').replace(/^\uFEFF/,'')):{}
  const session=new EvaluationSession({...settings,artwork})
  try {
    if(v.vue||v.piccl){
      const paths=v.vue??v.piccl
      const rows=await session.scoreMany(paths.map(path=>({task:name,path,count:Number(v.count??samples),piccl:!!v.piccl})))
      const results=rows.map((result,i)=>({...result,submission:basename(paths[i])}))
      const display=demo?results.map(({loss,...summary})=>summary):results
      console.log(JSON.stringify(display.length===1?display[0]:display,null,2))
    }else{
      const {image}=await session.render(name,{example:!!v.example,indices:[Number(v.index??0)]})
      writeFileSync(v.example??v.reference,v.example?image:png(image))
    }
  }finally{await session.close()}
}
if(import.meta.main)main().catch(err=>{console.error(err.message);process.exitCode=1})
