// Offline unless --paid, a directory and both cumulative caps are explicit.
import {parseArgs} from 'node:util'
import {resolve} from 'node:path'
import * as protocol from '../evaluation/protocol.mjs'
import {browserChannel} from '../scripts/browser.mjs'
import {models,methods,request,payloadHash} from './generation/requests.mjs'
import {generate,plan} from './generation/run.mjs'
import {configureProvider} from './models/dashscope.mjs'
import {methodFor,methodIds} from './methods/registry.mjs'
import {renderPublic,screen} from './generation/preview.mjs'

const usage=[
  'node experiments/generate.mjs [--task C] [--model qwen3.8-flash] [--method direct]',
  'Use comma-separated IDs or all. --task public selects tasks without local artwork.',
  'Models: '+models.join(', '),
  'Methods: '+methodIds().join(', ')+' (critique = Feedback, nocode = NoCodeGPT)',
  '--method all includes only the seven paper methods. Select registered extensions by ID.',
  'Optional: --artwork-dir DIR --channel msedge|chromium --concurrency 1 --rpm 30',
  'Default: offline validation only. No requests or files are created.',
  'Paid run: --paid --out DIR --budget TOKENS --max-calls N',
  'Set DASHSCOPE_BASE_URL and DASHSCOPE_API_KEY in the environment. Limits include prior usage in DIR.',
  'Review pending PNGs offline and list approved hashes in DIR/approved-images.json before resuming.'
].join('\n')
function select(text,allowed,all=allowed){
  const chosen=text==='all'?all:text.split(',')
  if(new Set(chosen).size!==chosen.length||chosen.some(name=>!allowed.includes(name)))throw Error('Unknown or duplicate selection')
  return chosen
}
function integer(value,max=Number.MAX_SAFE_INTEGER){
  const n=Number(value)
  if(!/^[1-9][0-9]*$/.test(value)||!Number.isSafeInteger(n)||n>max)throw Error('Expected a positive integer within the allowed limits')
  return n
}
async function main(){
  const options=Object.fromEntries(['task','model','method','budget','max-calls','out','rpm','concurrency','channel','artwork-dir']
    .map(k=>[k,{type:'string'}]))
  const {values:v,tokens}=parseArgs({options:{...options,paid:{type:'boolean'},help:{type:'boolean'}},tokens:true})
  if(v.help){console.log(usage);return}
  if(new Set(tokens.map(t=>t.name)).size!==tokens.length)throw Error('Repeated flag. Use comma-separated selections.')
  const channel=v.channel??browserChannel()
  if(!['msedge','chromium'].includes(channel))throw Error('Unknown browser channel')
  const names=Object.keys(protocol.tasks)
  const selected=v.task==='public'?names.filter(n=>!protocol.settings(n).localAssets.length):select(v.task??'C',names)
  const files=name=>v['artwork-dir']&&protocol.settings(name).localAssets.length?
    protocol.generationFilesWithArtwork(name,resolve(v['artwork-dir']),channel):protocol.generationFiles(name)
  const run={tasks:selected,models:select(v.model??models[0],models),methods:select(v.method??'direct',methodIds(),methods),files,
    rpm:integer(v.rpm??'30',60000),concurrency:integer(v.concurrency??'1',32)}
  const summary=plan(run)
  if(v.paid&&(!v.out||!v.budget||!v['max-calls']))throw Error('Paid use requires --out, --budget and --max-calls')
  if(v.budget!==undefined)run.budget=integer(v.budget)
  if(v['max-calls']!==undefined)run.maxCalls=integer(v['max-calls'])
  if(!v.paid){
    delete process.env.DASHSCOPE_API_KEY
    const requests=[]
    for(const task of selected){
      const packet=await files(task)
      for(const model of run.models)for(const method of summary.methods){
        if(methodFor(method).parent)continue
        requests.push(payloadHash(request(packet,model,method)))
      }
    }
    console.log(JSON.stringify({dryRun:true,...summary,checkedFirstStages:requests.length,
      firstStageSHA256:requests.length===1?requests[0]:undefined}))
    return
  }
  const provider=configureProvider(process.env.DASHSCOPE_BASE_URL,process.env.DASHSCOPE_API_KEY)
  delete process.env.DASHSCOPE_API_KEY
  let stop=false
  const hold=()=>{stop=true}
  process.on('SIGINT',hold)
  process.on('SIGTERM',hold)
  try{
    const results=await generate({...run,...provider,out:resolve(v.out),held:()=>stop,
      ocr:screen,render:input=>renderPublic(input,channel)})
    console.log(JSON.stringify({...summary,...results}))
    if(results.pending.length)process.exitCode=2
  }finally{
    process.off('SIGINT',hold)
    process.off('SIGTERM',hold)
  }
}
if(import.meta.main)main().catch(error=>{
  console.error(error.message)
  process.exitCode=1
})
