import { readFileSync, readdirSync } from 'node:fs'
import { join, resolve, basename } from 'node:path'
import { createHash } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import { toLegacy } from './rendering/adapter.mjs'

export const root=resolve(import.meta.dirname,'..')
export const read=path=>readFileSync(join(root,path),'utf8')
export const sha=data=>createHash('sha256').update(data).digest('hex')
const json=path=>JSON.parse(read(path))
export const tasks=json('benchmark/tasks.json'), index=json('dataset/designs/index.json')
const generation=json('benchmark/generation.json'), policy=json('benchmark/scoring.json')
const backing=json('evaluation/rendering/backings.json'), external=json('evaluation/rendering/external.json')
const {inputs,runtime}=json('scripts/assets.json')
export const taskIDs=Object.freeze(Object.keys(tasks))
export const count=json('benchmark/sampling.json').samples
export const group=policy.groupSize, failure=policy.failureLoss, lambda=policy.lambda
if(policy.metric!=='foreground-alpha-rgb-v1'||policy.background!=='transparent'||
   policy.backingPolicy!=='structural-and-semantic-v3'||policy.viewport!==256||policy.deviceScale!==4||
   policy.taskAggregation!=='log-mean-exp'||policy.benchmarkAggregation!=='mean-of-tasks'||
   count!==128||group!==16||failure!==1||!(lambda>0&&lambda<=700)) throw Error('Unsupported score protocol')

function checkName(name){
  if(!Object.hasOwn(tasks,name))throw Error('Unknown task '+name)
}
function checked(path,hash){
  const value=readFileSync(join(root,path))
  if(sha(value)!==hash)throw Error('File differs from its recorded digest: '+path)
  return value.toString('utf8')
}
// Verify the installed pack once, and recheck the selected file on every read.
// Hash exact published bytes, including the original numeric text and key order.
let pins, usesArchiveLabels
export function heldout(name) {
  checkName(name)
  if(!pins) {
    const files=readdirSync(join(root,inputs.path)).sort()
    const hashes=new Map(), tree=createHash('sha256')
    for(const file of files){
      const h=sha(readFileSync(join(root,inputs.path,file)))
      hashes.set(file,h)
      tree.update(h+'  '+file+'\n')
    }
    const digest=tree.digest('hex')
    usesArchiveLabels=digest===inputs.tree
    if(hashes.size!==inputs.count || (!usesArchiveLabels && digest!==inputs.englishTree))
      throw Error('Invalid held-out input pack. Install the frozen inputs.')
    pins=hashes
  }
  const file=name+'.json'
  // Installed release packs can predate the English categorical labels.
  const aliases=usesArchiveLabels && inputs.valueAliases[name]
  const rows=JSON.parse(checked(join(inputs.path,file),pins.get(file)),
    aliases?(_,v)=>typeof v==='string' && Object.hasOwn(aliases,v)?aliases[v]:v:undefined)
  if(rows.length!==count)throw Error('Invalid draw count')
  return rows
}
export function resolveTask(name){
  checkName(name)
  const {designId,variant='default'}=tasks[name]
  // Match the public export's SHA-256 without rounding or rewriting numeric literals.
  const doc=JSON.parse(read(index[designId].file),(_,value,ctx)=>
    typeof value==='number'?JSON.rawJSON(ctx.source):value)
  const entry=doc.variants[variant]
  const data=JSON.stringify(entry.contract,null,1)+'\n'
  const meta=JSON.parse(JSON.stringify(entry.reference))
  if(doc.designId!==designId || entry.contract.design!==name || sha(data)!==meta.contractSHA256)
    throw Error('Changed design or contract for '+name)
  const contract=JSON.parse(data)
  const nested=!!meta.recordKeys
  if(!isDeepStrictEqual(Object.keys(contract).sort(),generation.contractKeys[nested?'nested':'flat'].slice().sort()))
    throw Error('Public contract changed for '+name)
  return {designId,variant,descriptor:index[designId].variants[variant],entry,meta,nested,contract,data}
}
export function loadTask(name){
  const {meta,nested,contract}=resolveTask(name)
  return {name,meta,nested,example:contract.example,options:nested?contract.fixedOptions:contract.options,
    spec:backing[name],semantic:name==='texture-line'||name==='tonal-harmony'}
}
export function legacy(task,input,isPublic=false){
  if(!task.nested)return input
  const source=toLegacy(input).record
  if(isPublic && Object.hasOwn(task.meta,'recordLiteral')){
    if(!isDeepStrictEqual(source.record,task.meta.recordLiteral))throw Error('Public record mismatch')
    source.record=task.meta.recordLiteral
  }
  if(!isDeepStrictEqual(Object.keys(source).sort(),task.meta.recordKeys.slice().sort()))throw Error('Context mismatch')
  return Object.fromEntries(task.meta.recordKeys.map(k=>[k,source[k]]))
}
export function prepare(task,artwork={},example=false){
  const {meta,name}=task
  let code=checked(join('evaluation/rendering',meta.bundle),basename(meta.bundle,'.js'))
  // Exact status text is part of the pinned runtime's DOM checks, separate from the English task.
  const auditStatus=runtime.auditStatus[name]
  let payload=JSON.stringify(auditStatus?{...meta.payload,auditStatus}:meta.payload)
  for(const key of meta.localAssets){
    const uri=artwork[key], spec=external[key]
    const prefix='data:image/'+(key.endsWith('.jpg')?'jpeg':'webp')+';base64,'
    const token='__LOCAL__'+key+'__'
    if(spec.task!==name || !uri?.startsWith(prefix) || sha(Buffer.from(uri.slice(prefix.length),'base64'))!==spec.sha256)
      throw Error('Missing or invalid private artwork for '+name+'. See PROTOCOL.md')
    if(!payload.includes(token)&&!code.includes(token))throw Error('Missing artwork token')
    payload=payload.replaceAll(token,uri)
    code=code.replaceAll(token,uri)
  }
  if(!example&&name==='tensor-base-plane'){
    const anchor='return{width:y,height:g,pixels:d,viewBox:[u,p,b,x],status:e.status'
    if(code.split(anchor).length!==2||!code.includes('_[K]=2')||!code.includes('k>=0&&(_[M]=1)'))throw Error('Unknown tensor renderer')
    code=code.replace(anchor,'for(let m=0;m<_.length;m++)if(!_[m])d[4*m+3]=0;'+anchor)
  }
  const key=sha(JSON.stringify([name,meta.bundle,payload,task.spec,task.semantic,meta.inlineImages]))
  return {code,payload:JSON.parse(payload),key}
}
