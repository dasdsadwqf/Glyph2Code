import {existsSync,mkdirSync,readFileSync} from 'node:fs'
import {join} from 'node:path'
import {checkEnglish,LanguageHold,models,request,sha} from './requests.mjs'
import {methodFor,methodIds} from '../methods/registry.mjs'
import {parseStage} from './responses.mjs'
import {withLedger,jobPath,pin,record,read} from './ledger.mjs'

export function expand(selected){
  const required=new Set(selected)
  for(const id of selected){
    const {parent}=methodFor(id)
    if(parent)required.add(parent)
  }
  return methodIds().filter(k=>required.has(k))
}
export function plan({tasks,models:chosen,methods:selected}){
  const work=expand(selected)
  const pairs=tasks.length*chosen.length
  return {tasks:tasks.length,models:chosen,methods:work,configurations:pairs*work.length,
    maxRequests:pairs*work.reduce((sum,k)=>sum+(methodFor(k).parseNote?2:1),0)}
}
function approvals(out){
  const path=join(out,'approved-images.json')
  const list=existsSync(path)?read(path):[]
  if(!Array.isArray(list)||list.some(x=>typeof x!=='string'||!/^[a-f0-9]{64}$/.test(x)))
    throw Error('Expected approved-images.json to be a JSON array of reviewed SHA-256 digests')
  return new Set(list)
}
function validate(options){
  const count=(n,max=Number.MAX_SAFE_INTEGER)=>Number.isSafeInteger(n)&&n>=1&&n<=max
  if(!count(options.rpm,60000)||!count(options.budget)||!count(options.maxCalls)||!count(options.concurrency,32))
    throw Error('Invalid generation limits')
  for(const [selected,known] of [[options.models,models],[options.methods,methodIds()],[options.tasks,null]]){
    if(!Array.isArray(selected)||selected.length<1||new Set(selected).size!==selected.length||
       selected.some(x=>typeof x!=='string'||(known?!known.includes(x):!/^[A-Za-z0-9][A-Za-z0-9_.-]*$/.test(x))))
      throw Error('Invalid selection')
  }
  if(typeof options.send!=='function')throw Error('Missing transport')
}

async function draftFor({files,job,parent,options,approved,pending}){
  const {task,model,method}=job
  const draftMethod=methodFor(method).parent
  const dir=jobPath(options.out,{task,model,method:draftMethod})
  const memo=join(dir,'preview.json'), png=join(dir,'feedback.png')
  const {example,options:fixed,fixedOptions,propsType}=JSON.parse(files['contract.json'])
  let meta
  if(existsSync(memo))meta=read(memo)
  else {
    const result=await options.render({source:parent.code,example,options:fixedOptions??fixed,nested:!!propsType})
    const {mode,browser,error,image}=result
    meta={draft:parent.source,mode,browser,error}
    if(mode==='both'){
      pin(png,image)
      meta.screen=sha(image)
    }
    record(memo,meta)
  }
  if(meta.draft!==parent.source||!['code','compile','both'].includes(meta.mode)||
     (meta.mode==='both')!==!!meta.screen||(meta.mode==='compile')!==!!meta.error)
    throw Error('Invalid public preview checkpoint')
  const draft={mode:meta.mode,source:parent.code,error:meta.error}
  if(meta.error)checkEnglish(meta.error)
  if(meta.screen){
    const image=readFileSync(png)
    if(sha(image)!==meta.screen)throw Error('Changed public preview')
    const path=join(dir,'screen-check.json')
    if(!existsSync(path)){
      const text=await options.ocr(png)
      let result='unavailable'
      if(typeof text==='string'&&text.trim()){
        try {checkEnglish(text);result='clear'}
        catch(error){if(!(error instanceof LanguageHold))throw error;result='flagged'}
      }
      record(path,{sha:meta.screen,result})
    }
    const check=read(path)
    if(check.sha!==meta.screen)throw Error('Mismatched screen check')
    if(check.result!=='clear'&&!approved.has(meta.screen)){
      pending.push({...job,reason:'image review',sha:meta.screen,
        image:[model,'jobs',task,draftMethod,'feedback.png'].join('/')})
      return
    }
    draft.image=image
  }
  return {draft,meta}
}

async function block(state,task,model){
  const {options,ledger,pending}=state, files=state.files.get(task)
  const completed=new Map()
  for(const method of expand(options.methods)){
    ledger.stopIfHeld()
    const job={task,model,method}, dir=jobPath(options.out,job)
    const adapter=methodFor(method)
    const parent=completed.get(adapter.parent)
    if(adapter.parent&&!parent)continue // language hold on the parent
    mkdirSync(dir,{recursive:true,mode:0o700})
    const entry={...job,stages:[],source:null}
    let draft,outcome
    try{
      if(parent){
        entry.parent=parent.stages[0].request
        entry.draft=parent.source
        if(!parent.source)outcome={status:'no_draft'}
        else{
          const data=await draftFor({...state,files,job,parent})
          if(!data)continue
          draft=data.draft
          entry.preview=data.meta
        }
      }
      for(const stage of ['a','b']){
        if(outcome?.status)break
        const payload=request(files,model,method,draft,outcome?.note)
        const response=await ledger.call(job,stage,payload)
        const {text,...summary}=response
        entry.stages.push(summary)
        outcome=parseStage(method,response,{intermediate:stage==='a'&&!!adapter.parseNote,mode:draft?.mode})
      }
      entry.status=outcome.status
      // Both archival generators wrote with CRLF translation. These same
      // bytes, including the final newline, enter the follow-up prompts.
      const code=outcome.source?.replaceAll('\n','\r\n')
      if(outcome.source){
        entry.source=sha(code)
        pin(join(dir,adapter.target==='piccl'?'factory.js':'Submission.vue'),code)
      }
      record(join(dir,'generation.json'),entry)
      completed.set(method,{...entry,code})
      state.status[entry.status]=(state.status[entry.status]??0)+1
    }catch(error){
      if(!(error instanceof LanguageHold))throw error
      pending.push({...job,reason:'text language check'})
    }
  }
}

// The driver is transport-independent. Only the explicitly paid CLI path
// installs a real sender. Tests can replay a complete run without a network.
export async function generate(options){
  validate(options)
  const files=new Map()
  for(const name of options.tasks){
    const packet=await options.files(name)
    if(JSON.parse(packet['contract.json']).design!==name)throw Error('Task mismatch')
    request(packet,options.models[0],'direct')
    files.set(name,packet)
  }
  return withLedger(options,async ledger=>{
    const state={options,files,ledger,pending:[],approved:approvals(options.out),status:{}}
    const jobs=options.tasks.flatMap(task=>options.models.map(model=>[task,model]))
    let next=0,problem
    async function worker(){
      while(next<jobs.length&&!problem){
        try{await block(state,...jobs[next++])}
        catch(error){problem??=error;ledger.stopped=true}
      }
    }
    await Promise.all(Array.from({length:Math.min(jobs.length,options.concurrency)},worker))
    if(problem)throw problem
    return {calls:ledger.claims.size,spent:ledger.spent,status:state.status,pending:state.pending}
  })
}
