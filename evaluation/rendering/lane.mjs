import { parentPort, workerData } from 'node:worker_threads'
import { chromium } from 'playwright-core'
import { kernel, decode } from '../scoring/kernel.mjs'
import { sha,read,group,failure } from '../inputs.mjs'
import { useEdits } from './groups.mjs'

const file=name=>read('evaluation/rendering/'+name)
const html=file('render-host.html'), vue=file('vue.global.prod.js'), host=file('render-host.js')
const nested=file('adapter.mjs').replaceAll('export function','function')+'\n'+
  host.replace('props: { record: data.record, options: data.options }','props: fromLegacy(data)')
const support=['backing.js','camera.js','batch.js'].map(file).join('\n;\n')
const piHost=file('piccl/host.js')
let piBundle
const {channel,batch,trace}=workerData
let browser,stats,refs,gens
async function open(mode,code,options,fn) {
  const ctx=await browser.newContext({viewport:{width:256,height:256},deviceScaleFactor:options.example?1:4,
    offline:true,serviceWorkers:'block',acceptDownloads:false})
  try {
    await ctx.route('**/*',route=>route.abort())
    const page=await ctx.newPage()
    page.setDefaultTimeout(mode.piccl?6500:7000)
    let doc=html
    if(mode.piccl)doc=doc.replace("script-src 'unsafe-inline'", "script-src 'unsafe-inline' blob:")
    if(mode.ref&&options.inline)doc=doc.replace("img-src 'none'","img-src data:")
    await page.setContent(doc)
    if(!options.example)await page.addStyleTag({content:mode.piccl
      ?'html,body,#render,#render>svg{background:transparent!important}'
      :'html, body, body > #render { background: transparent !important }'})
    if(mode.piccl){
      await page.evaluate(async source=>{
        const url=URL.createObjectURL(new Blob([source],{type:'text/javascript'}))
        try {window.BenchmarkPiCCL=await import(url)}
        finally {URL.revokeObjectURL(url)}
      },piBundle??=file('piccl/index.mjs'))
      await page.addScriptTag({content:'window.BenchmarkFactory = ('+code+');\n'+piHost})
      try {await page.waitForFunction(()=>typeof window.BenchmarkFactory==='function')}
      catch(err){if(err.name==='TimeoutError')throw Error('Invalid PiCCL factory');throw err}
    } else {
      for(const content of [vue,code,options.nested&&!mode.ref?nested:host])
        await page.addScriptTag({content})
    }
    if(!options.example)await page.addScriptTag({content:support})
    return await fn(page)
  } finally {await ctx.close()}
}

async function pull(page,args,mode) {
  stats.transfers++
  let timer
  try{
    // Also bound an unresponsive page. A transport timeout is never a model error.
    return await Promise.race([
      args?page.evaluate(a=>window.beginGroup(a),args):page.evaluate(()=>window.pullFrames()),
      new Promise((_,reject)=>{timer=setTimeout(()=>reject(Error('Browser read timed out')),mode.ref?48000:64000)})
    ])
  } finally {clearTimeout(timer)}
}

async function frames(mode,code,options,inputs,hashes){
  const out=[]
  // A timed-out mount can finish late. Drop that context before continuing.
  while(out.length<inputs.length)await open(mode,code,options,async page=>{
    const first=out.length
    if(first)stats.submissionPages++
    while(out.length<inputs.length){
      const start=out.length
      const args=batch?(start!==first?null:{inputs:inputs.slice(first),mode,start}):{inputs:[inputs[start]],mode,start}
      const chunk=await pull(page,args,mode)
      if(!Array.isArray(chunk)||!chunk.length||chunk.length>4||start+chunk.length>inputs.length)
        throw Error('Invalid browser batch length')
      for(const row of chunk){
        if(row.index!==out.length)throw Error('Invalid browser frame order')
        if(row.error){
          if(mode.ref)throw Error('Reference failed')
          out.push({error:row.error,timedOut:row.timedOut})
          if(row.timedOut)return
          continue
        }
        const raw=decode(row.raw), edited=row.edited?decode(row.edited):null
        if(trace){
          hashes.push(sha(raw))
          if(edited)hashes.push(sha(edited))
        }
        const signal=!!edited && !mode.structural && !mode.piccl && kernel.probable(raw)
        out.push({raw,edited,edit:!!edited,signal,sign:row.sign})
      }
    }
  })
  return out
}

function foreground(mode,pixels){
  return mode.spec||mode.semantic?pixels:kernel.exterior(pixels)
}
function evidence({error,timedOut,sign,edit,signal}){
  return {error,timedOut,sign,edit,signal}
}
async function publicCheck(job,keepPixels=false) {
  stats.publicPages++
  const hashes=[]
  const [row]=await frames(job.mode,job.code,job.options,[job.example],hashes)
  return {evidence:keepPixels?row:evidence(row),hashes}
}
async function reference(job,inputs){
  const hashes=[]
  stats.referencePages++
  const mode={...job.refMode,ref:true}
  const results=await frames(mode,job.refCode,job.options,inputs,hashes)
  const images=results.map(row=>foreground(mode,row.raw))
  if(trace)refs.push([hashes,images.map(sha)])
  return images
}

async function scoreGroup(job,part) {
  const {start,records,submitted}=part
  const bytes=4194304
  let target=job.target
  if(target){
    if(target.byteLength!==records.length*bytes)throw Error('Invalid shared cache entry')
    stats.hits+=records.length
  }else{
    const images=await reference(job,records.map(record=>({...job.payload,record})))
    target=new SharedArrayBuffer(bytes*records.length)
    const dst=new Uint8Array(target)
    images.forEach((frame,i)=>dst.set(frame,i*bytes))
    job.created=target
  }
  const diagnostic=job.kind==='diagnostic'
  const pub=diagnostic?await publicCheck(job,true):part.probe??job.publicProbe??await publicCheck(job)
  const hashes=pub.hashes.slice()
  stats.submissionPages++
  const draws=await frames(job.mode,job.code,job.options,submitted,hashes)
  const all=[pub.evidence,...draws]
  const edit=useEdits(job.mode,all)
  // Only diagnostics include a reference and a scored frame for the public input.
  const rows=diagnostic?all:draws
  const failed=[], final=[]
  const loss=rows.map((row,i)=>{
    if(row.error){
      failed.push(i)
      if(trace)final.push(null)
      return failure
    }
    const pixels=foreground(job.mode,edit&&row.edited?row.edited:row.raw)
    if(trace)final.push(sha(pixels))
    return kernel.loss(Buffer.from(target,i*bytes,bytes),pixels)
  })
  if(trace)gens.push([hashes,final])
  return {start,loss,failed}
}
async function run(job){
  if(job.kind==='close'){
    await browser?.close()
    return {}
  }
  if(browser&&!browser.isConnected())browser=null
  browser??=await chromium.launch({channel:channel==='chromium'?undefined:channel,
    args:['--disable-gpu','--disable-background-networking']})
  stats={referencePages:0,submissionPages:0,publicPages:0,transfers:0,hits:0}
  refs=[];gens=[]
  const result={browser:browser.version(),stats,refs,gens}
  if(job.kind==='public')result.probe=await publicCheck(job)
  else if(job.kind==='reference'){
    const images=await reference(job,job.records.map(record=>({...job.payload,record})))
    if(job.image)result.image=images[0]
  } else if(job.kind==='example'){
    result.image=await open({ref:true},job.refCode,{...job.options,example:true},async page=>{
      await page.evaluate(data=>{window.scheduleRender(data,true)},{...job.payload,record:job.record})
      await page.waitForFunction(()=>document.querySelector('#render').dataset.state!=='running')
      if(await page.getAttribute('#render','data-state')!=='ok')throw Error('Public preview failed')
      return page.screenshot({animations:'disabled'})
    })
  } else {
    result.parts=[]
    for(const part of job.parts){
      if(job.kind==='diagnostic'){
        if(job.parts.length!==1||part.start!==0||!part.submitted.length||
           part.records.length!==part.submitted.length+1||part.records.length>130)
          throw Error('Invalid diagnostic group')
      }else if(!part.records.length||part.records.length>group)throw Error('Invalid group size')
      result.parts.push(await scoreGroup(job,part))
    }
  }
  if(job.created)result.target=job.created
  if(browser.contexts().length)throw Error('Leaked browser context')
  return result
}
parentPort.on('message',async job=>{
  try {parentPort.postMessage({result:await run(job)})}
  catch(error) {parentPort.postMessage({error:error.message,stack:error.stack})}
})
