// The generator alone owns the provider transport. Child processes inherit a
// small environment, never the key, held-out rows or any reference executable.
import {execFile} from 'node:child_process'
import {join,isAbsolute} from 'node:path'
import {readFileSync} from 'node:fs'
import {crc32,deflateSync,constants} from 'node:zlib'

function child(program,args,input,timeout=60000){
  const env={}
  for(const key of ['PATH','PATHEXT','SystemRoot','WINDIR','TEMP','TMP','TMPDIR','HOME','USERPROFILE',
    'LOCALAPPDATA','APPDATA','ProgramFiles','ProgramFiles(x86)','ProgramData','LANG','LC_ALL',
    'PLAYWRIGHT_BROWSERS_PATH','XDG_CACHE_HOME']){
    if(process.env[key])env[key]=process.env[key]
  }
  return new Promise((accept,reject)=>{
    const proc=execFile(program,args,{env,windowsHide:true,timeout,maxBuffer:2**20,killSignal:'SIGKILL'},
      (error,output)=>error?reject(Error('Offline process failed')):accept(output))
    proc.stdin.on('error',()=>reject(Error('Offline process input failed')))
    proc.stdin.end(input)
  })
}

export async function screen(file){
  try{
    const result=await child(process.execPath,[import.meta.filename,'--ocr'],readFileSync(file),30000)
    return JSON.parse(result)
  }catch{return null}
}

async function recognize(image){
  const {default:sharp}=await import('sharp')
  const {default:{createWorker,OEM,PSM}}=await import('tesseract.js')
  const {default:{code,langPath,gzip}}=await import('@tesseract.js-data/chi_sim')
  // A missing or relative langPath must never select the upstream CDN.
  if(code!=='chi_sim'||!isAbsolute(langPath)||!gzip)throw Error('Missing local OCR data')
  const worker=await createWorker(code,OEM.LSTM_ONLY,{langPath,gzip,cacheMethod:'none',errorHandler:()=>{}})
  try{
    await worker.setParameters({tessedit_pageseg_mode:PSM.AUTO})
    const scaled=await sharp(image).resize(768,768,{kernel:'cubic'}).png().toBuffer()
    const {data:{text,confidence}}=await worker.recognize(scaled)
    // A non-text glyph and an unreadable label can both produce empty OCR.
    return confidence>=50&&text?.trim()?text:null
  }finally{await worker.terminate()}
}
export async function renderPublic({source,example,options,nested},channel){
  if(!['msedge','chromium'].includes(channel))throw Error('Unknown preview browser')
  const payload={source,example,options,nested,channel}
  const result=JSON.parse(await child(process.execPath,[import.meta.filename,'--preview'],JSON.stringify(payload)))
  if(result.mode==='both'){
    result.image=Buffer.from(result.image,'base64')
    if(result.image.readUInt32BE(16)!==256||result.image.readUInt32BE(20)!==256)throw Error('Invalid preview size')
  }
  return result
}

async function preview({source,example,options,nested,channel}) {
  const {EvaluationSession}=await import('../../evaluation/evaluate.mjs')
  const {chromium}=await import('playwright-core')
  const session=new EvaluationSession({channel,workers:1})
  let browser
  try{
    const {code,compile_error}=await session.compile(source)
    if(compile_error){
      const line=compile_error.split('\n').find(x=>x.includes('Error:'))??'Invalid Vue component syntax'
      return {mode:'compile',error:line.replace(/(?:[a-zA-Z]:[\\/]|file:|\/(?:home|Users|tmp)\/)\S+/g,'Submission.vue').slice(0,250)}
    }
    // Refuse to execute generated components if Chromium cannot sandbox them.
    browser=await chromium.launch({channel:channel==='msedge'?channel:undefined,chromiumSandbox:true,
      args:['--disable-background-networking','--disable-gpu']})
    const context=await browser.newContext({offline:true,acceptDownloads:false,serviceWorkers:'block',
      viewport:{width:256,height:256},deviceScaleFactor:1})
    await context.route('**/*',route=>route.abort())
    const page=await context.newPage()
    page.setDefaultTimeout(7000)
    const read=file=>readFileSync(join(import.meta.dirname,'../../evaluation/rendering',file),'utf8')
    await page.setContent(read('render-host.html'))
    await page.addStyleTag({content:'html, body, body > #render { background: transparent !important }'})
    const host=read('render-host.js')
    const input=nested?{record:example.record,context:example.context,options}:{record:example,options}
    const script=nested?host.replace('props: { record: data.record, options: data.options }','props: data'):host
    if(nested&&host===script)throw Error('Unsupported rendering host')
    for(const content of [read('vue.global.prod.js'),code,script])await page.addScriptTag({content})
    await page.evaluate(data=>{window.scheduleRender(data,false)},input)
    const version=browser.version()
    try{
      await page.locator('#render:is([data-state="ok"],[data-state="error"])').waitFor({state:'attached'})
    }catch(error){
      if(error.name!=='TimeoutError')throw error
      return {mode:'code',browser:version}
    }
    if(await page.getAttribute('#render','data-state')==='error')return {mode:'code',browser:version}
    const png=await whitePreview(await page.screenshot({animations:'disabled',omitBackground:true}))
    return {mode:'both',browser:version,image:png.toString('base64')}
  }finally{
    await browser?.close()
    await session.close()
  }
}

// Reproduce both the archived white matte and its PNG encoding. Compositing
// in the browser instead changes some antialiased pixels by one intensity.
export async function whitePreview(image){
  const {default:sharp}=await import('sharp')
  const {data,info}=await sharp(image).ensureAlpha().raw().toBuffer({resolveWithObject:true})
  if(info.width!==256||info.height!==256||info.channels!==4)throw Error('Invalid screenshot')
  const rows=Buffer.alloc(769*256)
  for(let i=0,p=0;i<data.length;){
    rows[p++]=1 // PNG Sub filter
    const left=[0,0,0]
    for(let x=0;x<256;x++,i+=4)for(let c=0;c<3;c++){
      const white=255-Math.floor(((255-data[i+c])*data[i+3]+127)/255)
      rows[p++]=white-left[c]
      left[c]=white
    }
  }
  const u32=n=>{const b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
  const chunk=(tag,body)=>{
    const bytes=Buffer.concat([Buffer.from(tag),body])
    return Buffer.concat([u32(body.length),bytes,u32(crc32(bytes))])
  }
  const chunks=[Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',Buffer.from('00000100000001000802000000','hex'))]
  const bytes=deflateSync(rows,{level:1,strategy:constants.Z_RLE})
  for(let i=0;i<bytes.length;i+=8192)chunks.push(chunk('IDAT',bytes.subarray(i,i+8192)))
  return Buffer.concat([...chunks,chunk('IEND',Buffer.alloc(0))])
}
if(import.meta.main&&process.argv[2]==='--preview'){
  const result=await preview(JSON.parse(readFileSync(0,'utf8')))
  process.stdout.write(JSON.stringify(result))
}
if(import.meta.main&&process.argv[2]==='--ocr'){
  process.stdout.write(JSON.stringify(await recognize(readFileSync(0))))
}
