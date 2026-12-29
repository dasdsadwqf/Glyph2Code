// Resolve benchmark selectors without exposing the reference program or hidden inputs.
import {readFileSync, mkdirSync, writeFileSync} from 'node:fs'
import {dirname,join,resolve} from 'node:path'
import {isDeepStrictEqual,parseArgs} from 'node:util'
import {root,read as text,sha,tasks,resolveTask,legacy} from './inputs.mjs'
export {root,tasks}
export const read=path=>JSON.parse(text(path))
export const generation=read('benchmark/generation.json')
export const sampling=read('benchmark/sampling.json')
export const scoring=read('benchmark/scoring.json')
const audit=read('scripts/assets.json').runtime.auditStatus
let checks
export const drawChecks=()=>checks??=read('experiments/input-digests.json')
export const contract=name=>resolveTask(name).contract
export const settings=name=>resolveTask(name).meta
export function entry(name){
  const {descriptor,entry}=resolveTask(name)
  return {...descriptor,...JSON.parse(JSON.stringify(entry))}
}
export function reference(name){
  const {recordKeys,recordLiteral,extraPublic,...ref}=settings(name)
  if(audit[name])ref.payload={...ref.payload,auditStatus:audit[name]}
  return {designId:tasks[name].designId,...ref}
}

export function publicValue(nested,value){
  if(!nested)return value
  const {record,...context}=value
  // Preserve the original field order, including where "options" appeared.
  return {record,context:Object.fromEntries(Object.entries(context).map(([k,v])=>[k==='options'?'parameters':k,v]))}
}
export function domain(name){
  const {entry,meta,nested,contract:{example}}=resolveTask(name)
  const published=legacy({meta,nested},example,true)
  if(!isDeepStrictEqual(publicValue(nested,published),example))throw Error('Public record mismatch: '+name)
  return {design:name,domain:JSON.parse(JSON.stringify(entry.domain)),nested,
          published_record:published,extraPublic:meta.extraPublic??[]}
}

export function assertEnglish(text){
  const decoded=text.replace(/\\u([a-f0-9]{4})/gi,(_,code)=>String.fromCharCode(parseInt(code,16)))
  if(/[\u3400-\u9fff\uf900-\ufaff\u{20000}-\u{323af}]/u.test(decoded))throw Error('Expected an English prompt')
}
function publicFiles({data,meta},png){
  assertEnglish(data)
  if(!isDeepStrictEqual(generation.input,['contract.json','example.png']))throw Error('Unexpected public files')
  if(sha(png)!==meta.imageSHA256)throw Error('Changed example image')
  return {'contract.json':Buffer.from(data),'example.png':png}
}
export function generationFiles(name){
  const resolved=resolveTask(name)
  if(!resolved.descriptor.example || resolved.meta.localAssets.length)
    throw Error('Local artwork required. See PROTOCOL.md')
  return publicFiles(resolved,readFileSync(join(root,resolved.descriptor.example)))
}

export function exportTask(name,folder,files=generationFiles(name)){
  const out=resolve(folder)
  mkdirSync(dirname(out),{recursive:true})
  mkdirSync(out)
  for(const file of ['contract.json','example.png'])writeFileSync(join(out,file),files[file],{flag:'wx'})
}
export async function generationFilesWithArtwork(name,directory,channel){
  const resolved=resolveTask(name)
  if(!resolved.meta.localAssets.length)return generationFiles(name)
  if(!directory)throw Error('Local artwork required. See PROTOCOL.md')
  const {localArtwork}=await import('./rendering/assets.mjs')
  const {EvaluationSession}=await import('./evaluate.mjs')
  const artwork=await localArtwork(directory,[name])
  const session=new EvaluationSession({workers:1,artwork,channel})
  try{
    const {image}=await session.render(name,{example:true})
    return publicFiles(resolved,Buffer.from(image))
  }finally{await session.close()}
}

if(import.meta.main){
  const {values,positionals}=parseArgs({allowPositionals:true,options:{
    'artwork-dir':{type:'string'},channel:{type:'string'}
  }})
  if(positionals.length!==2)throw Error('Usage: node evaluation/protocol.mjs TASK NEW_DIRECTORY [--artwork-dir DIR] [--channel msedge|chromium]')
  const [name,folder]=positionals
  const files=await generationFilesWithArtwork(name,values['artwork-dir'],values.channel)
  exportTask(name,folder,files)
}
