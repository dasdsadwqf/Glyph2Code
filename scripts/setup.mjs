import {createHash} from 'node:crypto'
import {existsSync,readFileSync,writeFileSync,readdirSync,mkdirSync,mkdtempSync,renameSync,rmSync} from 'node:fs'
import {resolve,join,dirname} from 'node:path'
import {parseArgs} from 'node:util'
import {setTimeout as delay} from 'node:timers/promises'
import {unzipSync} from 'fflate'

const root=resolve(import.meta.dirname,'..')
const manifest=JSON.parse(readFileSync(join(root,'scripts/assets.json')))
const base='https://github.com/dasdsadwqf/Glyph2Code/releases/download/v1.1.0/'
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')

export function treeHash(dir){
  const names=readdirSync(dir,{recursive:true,withFileTypes:true})
  if(names.some(item=>!item.isDirectory()&&!item.isFile()))throw Error('Unexpected file type in '+dir)
  const files=names.filter(item=>item.isFile()).map(item=>join(item.parentPath,item.name).slice(dir.length+1).replaceAll('\\','/')).sort()
  const tree=createHash('sha256')
  for(const path of files)tree.update(sha(readFileSync(join(dir,path)))+'  '+path+'\n')
  return {tree:tree.digest('hex'),count:files.length}
}
export function verify(dir,spec){
  const {tree,count}=treeHash(dir)
  if(count!==spec.count||![spec.tree,spec.englishTree].includes(tree))throw Error('Data mismatch in '+dir)
}

// A server can return a partial body or ignore Range altogether. Never stitch
// together unrelated ranges. The caller checks the complete ZIP against its pin.
export async function fetchPack(url,request=fetch,wait=600){
  let chunks=[],offset=0
  for(let attempt=0;attempt<3;attempt++){
    try{
      const headers=offset?{Range:'bytes='+offset+'-'}:{}
      const res=await request(url,{headers,signal:AbortSignal.timeout(180000)})
      let total
      if(res.status===206){
        const span=/^bytes (\d+)-(\d+)\/(\d+)$/.exec(res.headers.get('content-range')??'')
        if(!span||Number(span[1])!==offset||Number(span[2])<offset||Number(span[2])>=Number(span[3]))
          throw Error('Invalid download range')
        total=Number(span[3])
      }else if(res.status===200){
        chunks=[]; offset=0
        total=Number(res.headers.get('content-length'))
      }else throw Error('HTTP '+res.status+' fetching '+url)
      for await(const part of res.body){chunks.push(part);offset+=part.byteLength}
      if(!total||total===offset)return Buffer.concat(chunks,offset)
      throw Error('Incomplete download')
    }catch(err){
      if(attempt===2)throw err
      await delay(wait*(attempt+1))
    }
  }
}

export function unpack(bytes,work,spec){
  for(const [key,data] of Object.entries(unzipSync(bytes))){
    if(!key.startsWith(spec.path+'/')||/[\\:]/.test(key)||key.split('/').some(p=>!p||p==='.'||p==='..'))
      throw Error('Invalid path in '+spec.file)
    const file=join(work,key)
    mkdirSync(dirname(file),{recursive:true})
    const name=key.slice(spec.path.length+1,-5)
    const labels=spec.valueAliases?.[name]
    let body=data
    if(labels){
      body=Buffer.from(data).toString('utf8')
      for(const [old,value] of Object.entries(labels))
        body=body.replaceAll(JSON.stringify(old),JSON.stringify(value))
    }
    writeFileSync(file,body,{flag:'wx'})
  }
}
async function install(name,spec,{verify:onlyCheck,local,generate}){
  const dest=join(root,spec.path)
  if(onlyCheck||existsSync(dest))verify(dest,spec)
  else{
    mkdirSync(dirname(dest),{recursive:true})
    const work=mkdtempSync(join(dirname(dest),'.glyph-'))
    try {
      const candidate=join(work,spec.path)
      if(name==='inputs'&&generate){
        const {materializeAll}=await import('../evaluation/sampling/materialize.mjs')
        await materializeAll({output:candidate})
      }else{
        const bytes=local?readFileSync(join(local,spec.file)):await fetchPack(base+spec.file)
        if(sha(bytes)!==spec.sha256)throw Error('Archive checksum mismatch for '+name)
        unpack(bytes,work,spec)
      }
      verify(candidate,{...spec,tree:spec.englishTree??spec.tree})
      renameSync(candidate,dest)
    }finally{rmSync(work,{recursive:true,force:true})}
  }
  console.log(name,'verified',spec.count,'files')
}
if(import.meta.main){
  const {values,positionals}=parseArgs({allowPositionals:true,options:{
    only:{type:'string',multiple:true},local:{type:'string'},verify:{type:'boolean'},generate:{type:'boolean'}
  }})
  const names=values.only?[...values.only,...positionals]:positionals.length?positionals:['runtime','inputs','results']
  if(names.some(n=>n!=='results'&&!Object.hasOwn(manifest,n)))
    throw Error('Choose from runtime, inputs, results or historical')
  for(const name of new Set(names)){
    if(name==='results'){
      const {verifyRun}=await import('../experiments/analysis/submissions.mjs')
      const {run,configurations}=verifyRun()
      console.log('results verified',run,configurations,'configurations')
    }else await install(name,manifest[name],values)
  }
}
