import {endianness} from 'node:os'
import {portable} from './portable.mjs'
if(endianness()!=='LE')throw Error('Little-endian RGBA required')
export const kernel=portable
const size=1024*1024*4
export function decode(data) {
  if(typeof data!=='string' || data.length<5 || data.length>1+4*Math.ceil(size/3) || data.length%4!==1)
    throw Error('Invalid RGBA payload')
  const bytes=Buffer.from(data.slice(1),'base64')
  const padding=data.endsWith('==')?2:data.endsWith('=')?1:0
  if(bytes.length!==(data.length-1)/4*3-padding)throw Error('Invalid base64')
  if(data[0]==='R')return kernel.expand(bytes)
  if(data[0]==='L' && bytes.length===size)return bytes
  throw Error('Invalid RGBA readout')
}
