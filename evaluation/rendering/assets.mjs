// In-memory restoration only. No downloads or filesystem output.
import {readFileSync, existsSync} from 'node:fs'
import {join} from 'node:path'
import {sha,read} from '../inputs.mjs'
export const specs=JSON.parse(read('evaluation/rendering/external.json'))

async function encodeEye(pix){
  // libwebp 1.6.0 with the reference crop and lossless settings. Avoid decoding
  // the PDF twice and keep all restricted pixels in process memory.
  const {default:sharp}=await import('sharp')
  const raw={width:pix.getWidth(),height:pix.getHeight(),channels:3}
  return sharp(Buffer.from(pix.getPixels()),{raw})
    .extract({left:54,top:58,width:104,height:104})
    .webp({lossless:true,quality:80,effort:4}).toBuffer()
}
async function extract(mupdf,doc,spec){
  const {scale,rect,quality}=spec
  const bbox=rect.map((v,i)=>i<2?Math.floor(v*scale+.001):Math.ceil(v*scale-.001))
  const page=doc.loadPage(spec.page-1)
  const pix=new mupdf.Pixmap(mupdf.ColorSpace.DeviceRGB,bbox,false)
  try{
    pix.clear(255)
    const dev=new mupdf.DrawDevice(mupdf.Matrix.identity,pix)
    try{
      page.run(dev,mupdf.Matrix.scale(scale,scale))
      dev.close()
    }finally{dev.destroy()}
    return quality?Buffer.from(pix.asJPEG(quality)):await encodeEye(pix)
  }finally{pix.destroy();page.destroy()}
}
export async function localArtwork(directory,names=[]){
  const tasks=new Set(Object.values(specs).map(s=>s.task))
  for(const name of names)if(!tasks.has(name))throw Error('Unknown restricted task: '+name)
  const out={},docs=new Map()
  try{
    for(const [key,spec] of Object.entries(specs)){
      if(names.length&&!names.includes(spec.task))continue
      if(!docs.has(spec.pdf)){
        const file=join(directory,spec.pdf+'.pdf')
        if(!existsSync(file))throw Error('Supply your own copy named '+spec.pdf+'.pdf')
        const bytes=readFileSync(file)
        if(sha(bytes)!==spec.pdf)throw Error('Source edition mismatch')
        const mupdf=await import('mupdf')
        docs.set(spec.pdf,mupdf.Document.openDocument(bytes,'application/pdf'))
      }
      const bytes=await extract(await import('mupdf'),docs.get(spec.pdf),spec)
      if(sha(bytes)!==spec.sha256)throw Error('Artwork hash differs for '+key)
      const mime=spec.quality?'jpeg':'webp'
      out[key]='data:image/'+mime+';base64,'+bytes.toString('base64')
    }
    return out
  }finally{for(const doc of docs.values())doc.destroy()}
}

if(import.meta.main){
  const [directory,flag,...names]=process.argv.slice(2)
  if(!directory||flag&&(flag!=='--stream'||!names.length||process.stdout.isTTY))
    throw Error('Provide a local directory. Only pipe --stream TASK [...] to the evaluator.')
  const assets=await localArtwork(directory,names)
  if(flag)console.log(JSON.stringify(assets))
  else for(const key of Object.keys(assets))console.log('verified',key)
}
