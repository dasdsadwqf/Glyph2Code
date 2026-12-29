import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {existsSync, readFileSync, mkdirSync, writeFileSync, realpathSync} from 'node:fs'
import {endianness} from 'node:os'
import {join, resolve, sep, relative, isAbsolute, dirname, basename} from 'node:path'
import {parseArgs} from 'node:util'
import {unzipSync} from 'fflate'

export const experiments = resolve(import.meta.dirname,'..')
export const readJson = path=>JSON.parse(readFileSync(path,'utf8'))
const benchmark = name=>readJson(join(experiments,'../benchmark',name+'.json'))
const policy = benchmark('scoring'), sampling = benchmark('sampling')
export const {samples,precisionDiagnostic} = sampling
export const {lambda} = policy
// NPZ axes have no labels. The pinned archives share this column order, which
// differs from the order in which the generation queue dispatches methods.
export const models = Object.freeze(['GLM-5.4','Kimi K3.1 Pro','Qwen3.8 Flash','Qwen4-35B-A3B'])
export const strategies = Object.freeze(['Direct','DB','NoCodeGPT','Plan','Feedback','Repair','PiCCL'])
export const cells = models.length*strategies.length
const shape = [571,models.length,strategies.length]
const sha = bytes=>createHash('sha256').update(bytes).digest('hex')
export const englishDir=join(experiments,'results','english')
const historical = '19bc701087968de1d97f406574f378e4d33ef53f02e1b43cf89024d8cb0aa8f0'
const english = 'c695e63193f2db92a564db6842b27e36c47eec6474f5fa5243eb1cff5931eb2b'
const diagnostics = 'b912b0f7ea0616cdc04a0649ea786f00f0ccf0f29ea63be0dcc843c21ea1c938'

function canonical(path){
  const parent=dirname(path)
  if(existsSync(path))return realpathSync.native(path)
  return parent===path?path:join(canonical(parent),basename(path))
}
function inside(root,dest){
  const r=relative(canonical(root),canonical(dest))
  return !isAbsolute(r)&&r!=='..'&&!r.startsWith('..'+sep)
}
export function options(args) {
  const {values} = parseArgs({args,options:{data:{type:'string'},output:{type:'string'}}})
  const data = resolve(values.data??englishDir)
  const old=join(experiments,'data'),generated=join(experiments,'generated')
  const output=resolve(values.output??(inside(englishDir,data)?generated:
    inside(old,data)?join(generated,'historical'):join(data,'reproduced')))
  if(!relative(canonical(data),canonical(output))||inside(join(experiments,'results'),output)||inside(old,output))
    throw Error('Use a separate output directory to preserve the input pack')
  return {data,output}
}
export function writeFiles(output,files) {
  mkdirSync(output,{recursive:true})
  for(const [name,text] of Object.entries(files)) writeFileSync(join(output,name),text)
}

// The pinned NPZs use C-order little-endian NPY v1. No pickle or code evaluation.
function unpack(bytes,schema) {
  assert.equal(endianness(),'LE')
  const zip=unzipSync(bytes)
  return Object.fromEntries(Object.entries(schema).map(([name,[type,dimensions]])=>{
    const raw=zip[name+'.npy']
    const b=Buffer.from(raw.buffer,raw.byteOffset,raw.byteLength)
    assert.equal(b.toString('latin1',0,8),'\x93NUMPY\x01\x00')
    const start=10+b.readUInt16LE(8), dims=dimensions.join(', ')+(dimensions.length===1?',':'')
    assert.equal(b.toString('ascii',10,start).trim(),
      "{'descr': '"+type+"', 'fortran_order': False, 'shape': ("+dims+"), }",name)
    const n=dimensions.reduce((a,b)=>a*b,1)
    const offset=b.byteOffset+start
    let values
    if(type==='<f8') values=new Float64Array(b.buffer,offset,n)
    if(type==='|b1') values=new Uint8Array(b.buffer,offset,n)
    if(type==='<i8') values=Array.from(new BigInt64Array(b.buffer,offset,n),Number)
    if(type==='<U31') {
      const codes=new Uint32Array(b.buffer,offset,31*n)
      values=Array.from({length:n},(_,i)=>String.fromCodePoint(...codes.subarray(i*31,(i+1)*31)).replace(/\0+$/,''))
    }
    assert.equal(b.length-start,n*(type==='|b1'?1:type==='<U31'?124:8))
    return [name,values]
  }))
}

export function readMeasurements(bytes) {
  const digest=sha(bytes)
  if(digest!==historical && digest!==english) throw Error('Unrecognized measurements.npz digest')
  const perDraw=[...shape,samples]
  const d=unpack(bytes,{
    task:['<U31',[571]],groups:['<i8',[571]],units:['<i8',[571]],distinct:['<i8',[571]],seen:['<i8',[571]],
    loss:['<f8',perDraw],failed:['|b1',perDraw],public:['<f8',shape],old:['<f8',shape],fixed:['|b1',shape]
  })
  return {...d, historical:digest===historical}
}

export function loadDiagnostics(data) {
  const path=join(data,'diagnostics.npz')
  if(!existsSync(path)) throw Error('The historical checks require diagnostics.npz. Run npm run setup -- historical.')
  const bytes=readFileSync(path)
  assert.equal(sha(bytes),diagnostics,'Incorrect diagnostics.npz digest')
  return unpack(bytes,{low:['<f8',shape],high:['<f8',shape],empty:['|b1',shape],
    old_n:['<i8',shape],old_success:['<i8',shape]})
}

export const sum = values=>values.reduce((a,b)=>a+b,0)
export const mean = values=>sum(values)/values.length
export const count = (values,predicate=Boolean)=>values.reduce((n,v,i)=>n+Number(predicate(v,i)),0)
export const row = (a,i)=>a.subarray(i*samples,(i+1)*samples)
export function score(values,lam=lambda) {
  if(!values.length) throw Error('Empty sample')
  // The archived estimator uses float64 means, including every failure.
  // Pair adjacent partial sums to keep rounding error small on 128-draw rows.
  const partials=new Float64Array(8)
  for(let i=0;i<values.length;i++) {
    const x=values[i]
    if(!(x>=0 && x<=1)) throw Error('Invalid loss')
    partials[i%8]+=lam?Math.exp(x*lam):x
  }
  const [a,b,c,d,e,f,g,h]=partials
  const avg=(((a+b)+(c+d))+((e+f)+(g+h)))/values.length
  return lam?Math.log(avg)/lam:avg
}

export function verifyManifest({task,groups,distinct,seen}) {
  const draws=readJson(join(experiments,'input-digests.json'))
  assert.deepEqual(task,Object.keys(benchmark('tasks')),'Task order mismatch')
  assert.deepEqual(new Set(task),new Set(Object.keys(draws)),'Unmatched draw checks')
  assert.deepEqual(distinct,task.map(t=>draws[t].distinct),'Inconsistent per-task draw counts')
  assert.deepEqual(new Set(groups),new Set(Array.from({length:317},(_,i)=>i)),'Invalid publication groups')
  assert.deepEqual([sum(distinct),sum(seen)],[65444,5671])
}

export function loadArchive(data) {
  assert.ok(policy.failureLoss===1 && policy.metric==='foreground-alpha-rgb-v1' &&
    policy.taskAggregation==='log-mean-exp' && policy.benchmarkAggregation==='mean-of-tasks' &&
    lambda===8 && samples===128,'Unsupported scoring or sampling policy')
  const path=join(data,'measurements.npz')
  if(!existsSync(path)) throw Error('Missing measurements.npz. Run npm run setup -- results or use --data DIR.')
  const d=readMeasurements(readFileSync(path)), {loss,failed,fixed}=d
  if(resolve(data)===englishDir&&d.historical) throw Error('Expected the English experiment archive')
  verifyManifest(d)
  const scores=new Float64Array(fixed.length), ok=new Uint8Array(fixed.length), none=ok.slice()
  let failures=0
  for(let i=0;i<fixed.length;i++) {
    scores[i]=score(row(loss,i))
    let n=0
    for(let k=i*samples;k<(i+1)*samples;k++) if(failed[k]) {
      assert.equal(loss[k],1,'Failure must have loss 1')
      n++
    }
    failures+=n
    ok[i]=Number(!n)
    none[i]=Number(n===samples)
    if(fixed[i]) assert.ok(none[i],'Fixed failure with successful draw')
  }
  const totals=[sum(fixed)*samples,failures,loss.length-failures,sum(ok),sum(none)]
  assert.deepEqual(totals,d.historical?[244736,354527,1691937,13086,2677]:[283776,390629,1655835,12806,2957])
  return {...d,scores,ok,none}
}

// Reduce the task axis only, leaving cells in model-major order.
export function cellMeans(values,mask) {
  const result=new Float64Array(cells)
  let n=0
  for(let i=0;i<values.length;i+=cells) if(!mask || mask[i/cells]) {
    for(let j=0;j<cells;j++) result[j]+=values[i+j]
    n++
  }
  assert.ok(n>0)
  return result.map(x=>x/n)
}
export function inversions(a,b) {
  let n=0
  for(let i=0;i<a.length;i++) for(let j=i+1;j<a.length;j++) {
    if((a[i]<a[j])!==(b[i]<b[j])) n++
  }
  return n
}
export function sensitivity({loss,scores}) {
  const base=cellMeans(scores)
  return [4,0].map(lam=>{
    const means=cellMeans(scores.map((_,i)=>score(row(loss,i),lam)))
    return {lam,means,inversions:inversions(base,means)}
  })
}
