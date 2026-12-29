// One writer per output directory. All claims are durable before dispatch.
// A missing or ambiguous receipt stops the run and must never trigger a retry.
import {appendFileSync, existsSync, globSync, mkdirSync, readFileSync, readdirSync, unlinkSync, writeFileSync} from 'node:fs'
import {join} from 'node:path'
import {setTimeout as sleep} from 'node:timers/promises'
import {models,payloadHash,sha} from './requests.mjs'
import {methodIds} from '../methods/registry.mjs'
import {receipt} from './responses.mjs'

export const read=file=>JSON.parse(readFileSync(file))
export const write=(file,data)=>writeFileSync(file,data,{flag:'wx',mode:0o600,flush:true})
export function pin(file,data) {
  const bytes=Buffer.isBuffer(data)?data:Buffer.from(data)
  if(existsSync(file)){
    if(!readFileSync(file).equals(bytes))throw Error('Changed checkpoint: '+file)
  }else write(file,bytes)
}
export const record=(file,obj)=>pin(file,JSON.stringify(obj)+'\n')
export function reserve(q){
  const serialized=JSON.stringify(q)
  return Buffer.byteLength(serialized)+4096*serialized.split('data:image/').length+q.max_completion_tokens
}
export const jobPath=(out,{task,model,method})=>join(out,model,'jobs',task,method)
const key=({task,model,method,stage})=>[task,model,method,stage].join('/')
const digest=/^[a-f0-9]{64}$/

export async function withLedger(options,fn) {
  const {out,endpoint}=options
  mkdirSync(out,{recursive:true,mode:0o700})
  const lock=join(out,'generation.lock')
  try{write(lock,'Exclusive generator lock. Check for an active writer before removing.\n')}
  catch(e){if(e.code==='EEXIST')throw Error('Generation directory locked');throw e}
  try{
    const stamp=join(out,'run.json')
    if(!existsSync(stamp)&&readdirSync(out).some(f=>f!=='generation.lock'))
      throw Error('Use an empty generation directory or resume an existing run')
    record(stamp,{protocol:'glyph-generation-v1',endpointHash:sha(endpoint)})
    const ledger=new Ledger(options)
    return await fn(ledger)
  }finally{unlinkSync(lock)}
}

class Ledger {
  constructor(options){
    this.options=options
    this.log=join(options.out,'ledger.jsonl')
    this.spent=0
    this.reserved=0
    this.claims=new Map()
    this.ids=new Set()
    this.payloads=new Set()
    this.inflight=new Set()
    this.next=0
    this.gate=Promise.resolve()
    if(!existsSync(this.log)){
      if(readdirSync(options.out).some(f=>models.includes(f)))throw Error('Missing ledger')
      write(this.log,'')
    }
    // Verify the whole run, including previously selected tasks, before any call.
    const history=readFileSync(this.log,'utf8')
    if(history&&!history.endsWith('\n'))throw Error('Truncated ledger')
    for(const line of history.split('\n')){
      if(!line)continue
      const event=JSON.parse(line)
      if(event.type==='claim')this.register(event)
      else if(event.type==='receipt'){
        const claim=this.claims.get(event.key)
        if(!claim||claim.received)throw Error('Orphan or duplicate receipt')
        this.finish(claim,event)
      }else throw Error('Invalid ledger event')
    }
    // Rolling a ledger back to a complete line can leave receipts outside
    // today's task selection. Account for the entire directory before sending.
    const known=new Set(Array.from(this.claims.values(),claim=>this.responseFile(claim)))
    for(const file of globSync('*/jobs/*/*/[ab].json',{cwd:options.out})){
      if(!known.has(join(options.out,file)))throw Error('Response without a claim: '+file)
    }
    for(const claim of this.claims.values())if(!claim.received)this.finish(claim)
    if(this.spent>options.budget||this.claims.size>options.maxCalls)throw Error('Limits below previous usage')
  }
  append(event){
    appendFileSync(this.log,JSON.stringify(event)+'\n',{flush:true})
  }
  register(claim){
    const {model,method,task,stage,payload,reserve:size}=claim
    if(!models.includes(model)||!methodIds().includes(method)||!/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(task)||
      !['a','b'].includes(stage)||!digest.test(payload)||!Number.isSafeInteger(size)||size<=0||
      this.claims.has(key(claim))||this.payloads.has(payload)||Object.hasOwn(claim,'received'))
      throw Error('Invalid or duplicate claim')
    this.claims.set(key(claim),claim)
    this.payloads.add(payload)
    this.reserved+=size
  }
  responseFile(claim){
    return join(jobPath(this.options.out,claim),claim.stage+'.json')
  }
  load(claim){
    const file=this.responseFile(claim)
    if(!existsSync(file))throw Error('Missing receipt for unresolved claim '+key(claim))
    const data=readFileSync(file)
    const {payload,reply}=JSON.parse(data)
    if(payload!==claim.payload)throw Error('Changed payload')
    const hash=sha(data)
    if(claim.received&&hash!==claim.received)throw Error('Changed response')
    return {hash,parsed:receipt(reply,claim.model,claim.reserve)}
  }
  finish(claim,expected){
    const {hash,parsed}=this.load(claim)
    if(this.ids.has(parsed.request))throw Error('Duplicate provider request ID')
    const event={type:'receipt',key:key(claim),hash,request:parsed.request,cost:parsed.cost}
    if(expected){
      if(JSON.stringify(expected)!==JSON.stringify(event))throw Error('Receipt does not match ledger')
    }else this.append(event)
    this.ids.add(parsed.request)
    claim.received=hash
    this.spent+=parsed.cost
    this.reserved-=claim.reserve
    return parsed
  }
  stopIfHeld(){
    if(this.stopped||this.options.held?.()||existsSync(join(this.options.out,'HOLD')))throw Error('Generation held')
  }
  async admit(claim,q){
    const opts=this.options
    const {reserve:size}=claim
    while(true){
      this.stopIfHeld()
      if(this.claims.size>=opts.maxCalls)throw Error('Request cap reached')
      if(this.spent+this.reserved+size<=opts.budget)break
      if(!this.inflight.size)throw Error('Insufficient token budget for next reservation of '+size)
      await Promise.race(this.inflight)
    }
    const wait=this.next-performance.now()
    if(wait>0)await sleep(Math.ceil(wait))
    this.stopIfHeld()
    if(existsSync(this.responseFile(claim)))throw Error('Response without a claim')
    this.register(claim)
    this.append(claim)
    this.next=performance.now()+60000/opts.rpm
    const promise=this.send(claim,q)
    this.inflight.add(promise)
    return {promise}
  }
  async send(claim,q){
    const job=key(claim)
    try{
      const reply=await this.options.send(q)
      record(this.responseFile(claim),{payload:claim.payload,reply})
      return this.finish(claim)
    }catch{
      this.stopped=true
      throw Error('Provider outcome unresolved for '+job+'. Verify the receipt before resuming.')
    }
  }
  async call(job,stage,q){
    this.stopIfHeld()
    const payload=payloadHash(q), size=reserve(q)
    const claim={type:'claim',...job,stage,payload,reserve:size}
    const id=key(claim), previous=this.claims.get(id)
    if(previous){
      if(previous.payload!==payload||previous.reserve!==size||!previous.received)
        throw Error('Changed request or unresolved claim for '+id)
      return {...this.load(previous).parsed,payload}
    }
    // Serialize just the launch decision, never the provider round trip.
    const admission=this.gate.then(()=>this.admit(claim,q))
    this.gate=admission.then(()=>{},()=>{this.stopped=true})
    const {promise}=await admission
    try{return {...await promise,payload}}
    finally{this.inflight.delete(promise)}
  }
}
