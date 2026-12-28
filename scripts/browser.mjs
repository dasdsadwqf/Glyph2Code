import {existsSync} from 'node:fs'
import {join,dirname} from 'node:path'
import {createRequire} from 'node:module'
import {spawnSync} from 'node:child_process'

export function browserChannel(){
  const selected=process.env.GLYPH_BROWSER
  if(selected){
    if(!['msedge','chromium'].includes(selected))throw Error('Invalid GLYPH_BROWSER')
    return selected
  }
  const edge=[process.env['ProgramFiles(x86)'],process.env.ProgramFiles,process.env.LOCALAPPDATA]
    .some(dir=>dir&&existsSync(join(dir,'Microsoft/Edge/Application/msedge.exe')))
  return edge||['/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
    '/opt/microsoft/msedge/msedge'].some(existsSync)?'msedge':'chromium'
}
async function check(channel){
  const {chromium}=await import('playwright-core')
  const b=await chromium.launch({channel:channel==='msedge'?channel:undefined,
    args:['--disable-background-networking','--disable-gpu']})
  try{
    const page=await b.newPage()
    if(!await page.evaluate(()=>!!(Uint8Array.prototype.toBase64 &&
        HTMLCanvasElement.prototype.requestPaint && CanvasRenderingContext2D.prototype.drawElementImage)))
      throw Error('Unsupported Canvas API. Update Edge or set GLYPH_BROWSER=chromium and rerun npm ci.')
    console.log('Browser',channel,b.version())
  }
  finally{await b.close()}
}
if(import.meta.main){
  if(/^(1|true|yes)$/i.test(process.env.PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD||'')){
    console.log('Browser setup skipped by PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD')
  }else{
    const channel=browserChannel()
    if(channel==='msedge')await check(channel)
    else{
      const cli=join(dirname(createRequire(import.meta.url).resolve('playwright-core/package.json')),'cli.js')
      const result=spawnSync(process.execPath,[cli,'install','chromium','--only-shell'],{stdio:'inherit'})
      if(result.status!==0)throw result.error||Error('Chromium setup failed')
      await check(channel)
    }
  }
}
