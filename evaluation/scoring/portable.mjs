import { readFileSync } from 'node:fs'
import Decimal from 'decimal.js'
// V8 exp/log can differ in their final bit across runtimes. Start from
// binary64 inputs and round back to binary64 before compensated summation.
const Precise=Decimal.clone({precision:40})
const precise=x=>new Precise(x.toExponential(48))
const side=1024, pixels=side*side, size=pixels*4
function validate(a,b){
  if(!(a instanceof Uint8Array)||!(b instanceof Uint8Array)||a.length!==b.length||
     !a.length||a.length%4||a.length>size)throw Error('Expected equal-sized RGBA frames')
}
export function reduce(both,mass,color) {
  return mass===0?0:Math.min(1,(1-both/mass)+color/(765*mass))
}
export function scalar(a,b){
  validate(a,b)
  let both=0,mass=0,color=0
  for(let i=0;i<a.length;i+=4){
    const x=a[i+3],y=b[i+3]
    const shared=Math.min(x,y)
    both+=shared
    mass+=Math.max(x,y)
    if(shared)color+=shared*(Math.abs(a[i]-b[i])+Math.abs(a[i+1]-b[i+1])+Math.abs(a[i+2]-b[i+2]))
  }
  return reduce(both,mass,color)
}

function simdKernel(){
  if(process.env.GLYPH_KERNEL==='js'||typeof WebAssembly==='undefined')return null
  const bytes=readFileSync(new URL('./metric.wasm',import.meta.url))
  if(!WebAssembly.validate(bytes))return null
  const {parts,memory}=new WebAssembly.Instance(new WebAssembly.Module(bytes)).exports
  const mem=new Uint8Array(memory.buffer)
  return (a,b)=>{
    validate(a,b)
    if(a.length%16)return scalar(a,b)
    mem.set(a)
    mem.set(b,size)
    return reduce(...parts(a.length))
  }
}
if(process.env.GLYPH_KERNEL && !['js','auto'].includes(process.env.GLYPH_KERNEL))throw Error('Use GLYPH_KERNEL=auto or js')
const simd=simdKernel()
function words(buf){
  if(!(buf instanceof Uint8Array)||buf.length!==size||buf.byteOffset%4)throw Error('Invalid full frame')
  return new Uint32Array(buf.buffer,buf.byteOffset,pixels)
}
function expand(runs){
  if(!runs.length||runs.length%8||runs.length>size)throw Error('Invalid RGBA runs')
  const result=Buffer.allocUnsafeSlow(size)
  const dest=words(result)
  let pos=0
  for(let i=0;i<runs.length;i+=8){
    const n=runs.readUInt32LE(i),value=runs.readUInt32LE(i+4)
    if(!n||n>pixels-pos)throw Error('Invalid RGBA length')
    if(n===1)dest[pos]=value
    else dest.fill(value,pos,pos+n)
    pos+=n
  }
  if(pos!==pixels)throw Error('Truncated RGBA')
  return result
}
let stack
function exterior(buf){
  const a=words(buf)
  let top=0
  function visit(i){
    if(a[i]===0xffffffff){
      stack??=new Uint32Array(pixels)
      a[i]=0xffffff
      stack[top++]=i
    }
  }
  for(let i=0;i<side;i++){
    visit(i);visit(pixels-side+i);visit(i*side);visit(i*side+side-1)
  }
  while(top){
    const i=stack[--top]
    if(i%side)visit(i-1)
    if((i+1)%side)visit(i+1)
    if(i>=side)visit(i-side)
    if(i+side<pixels)visit(i+side)
  }
  return buf
}
function probable(buf){
  const a=words(buf)
  let left=side,right=-1,up=side,down=-1,white=false
  for(let i=0;i<pixels;i++){
    const v=a[i]
    if(!(v>>>24))continue
    white||=(v&0xffffff)===0xffffff
    const x=i%side,y=i>>>10
    if(x<left)left=x
    if(x>right)right=x
    if(y<up)up=y
    if(y>down)down=y
  }
  if(!white||right-left<3||down-up<3)return false
  for(let y=up+1;y<down;y++)for(let x=left+1;x<right;x++)if(a[side*y+x]>>>24!==255)return false
  return true
}
function aggregate(values,lambda,diagnosticSize=0){
  // The archived qball-raw diagnostic has 129 probes. Ordinary draws stay capped at 128.
  const limit=diagnosticSize===129?129:128
  if(!Array.isArray(values)||!values.length||values.length>limit||!(lambda>0&&lambda<=700))throw Error('Invalid aggregation')
  const partials=[]
  for(const v of values){
    if(typeof v!=='number'||!(v>=0&&v<=1))throw Error('Invalid loss')
    let x=precise(lambda*v).exp().toNumber(),j=0
    for(let y of partials){
      if(Math.abs(x)<Math.abs(y))[x,y]=[y,x]
      const hi=x+y,lo=y-(hi-x)
      if(lo)partials[j++]=lo
      x=hi
    }
    partials.length=j
    partials.push(x)
  }
  let hi=partials.pop(),lo=0
  while(partials.length){
    const x=hi,y=partials.pop()
    hi=x+y;lo=y-(hi-x)
    if(lo)break
  }
  if(partials.length&&lo*partials.at(-1)>0){
    const twice=2*lo,rounded=hi+twice
    if(rounded-hi===twice)hi=rounded
  }
  return precise(hi/values.length).ln().toNumber()/lambda
}
export const portable={loss:simd??scalar,backend:simd?'wasm-simd':'js',expand,probable,exterior,aggregate}
