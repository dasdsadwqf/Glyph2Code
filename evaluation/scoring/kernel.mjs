import { createRequire } from 'node:module'
import { endianness } from 'node:os'
import { statSync } from 'node:fs'
const binary=new URL('./metric.node',import.meta.url)
if(endianness()!=='LE')throw Error('Little-endian RGBA required')
const built=statSync(binary,{throwIfNoEntry:false})?.mtimeMs
if(!built || ['addon.cpp','metric.cpp','build.mjs'].some(name=>statSync(new URL(name,import.meta.url)).mtimeMs>built))
  throw Error('Run npm run build:metric first')
export const native=createRequire(import.meta.url)('./metric.node')
const size=1024*1024*4
export function decode(data) {
  if(typeof data!=='string' || data.length<5 || data.length>1+4*Math.ceil(size/3) || data.length%4!==1)
    throw Error('Invalid RGBA payload')
  const bytes=Buffer.from(data.slice(1),'base64')
  const padding=data.endsWith('==')?2:data.endsWith('=')?1:0
  if(bytes.length!==(data.length-1)/4*3-padding)throw Error('Invalid base64')
  if(data[0]==='R')return native.expand(bytes)
  if(data[0]==='L' && bytes.length===size)return bytes
  throw Error('Invalid RGBA readout')
}
