import {createHash} from 'node:crypto'
import {existsSync,readFileSync,writeFileSync,readdirSync,mkdirSync,mkdtempSync,renameSync,rmSync} from 'node:fs'
import {resolve,join,dirname} from 'node:path'
import {parseArgs} from 'node:util'
import {unzipSync} from 'fflate'

const root=resolve(import.meta.dirname,'..')
const manifest=JSON.parse(readFileSync(join(root,'scripts/assets.json')))
const base='https://github.com/dasdsadwqf/Glyph2Code/releases/download/v1.1.0/'
const sha=bytes=>createHash('sha256').update(bytes).digest('hex')
function verify(dir,spec){
  const names=readdirSync(dir,{recursive:true,withFileTypes:true})
  if(names.some(item=>!item.isDirectory()&&!item.isFile()))throw Error('Unexpected file type in '+dir)
  const files=names.filter(item=>item.isFile()).map(item=>join(item.parentPath,item.name).slice(dir.length+1).replaceAll('\\','/')).sort()
  const tree=createHash('sha256')
  for(const path of files)tree.update(sha(readFileSync(join(dir,path)))+'  '+path+'\n')
  if(files.length!==spec.count||![spec.tree,spec.englishTree].includes(tree.digest('hex')))throw Error('Data mismatch in '+dir)
}
async function install(name,spec,{verify:onlyCheck,local}){
  const dest=join(root,spec.path)
  if(onlyCheck||existsSync(dest))verify(dest,spec)
  else{
    let bytes
    if(local)bytes=readFileSync(join(local,spec.file))
    else{
      const response=await fetch(base+spec.file,{signal:AbortSignal.timeout(180000)})
      if(!response.ok)throw Error('Download failed for '+name+' (HTTP '+response.status+')')
      bytes=new Uint8Array(await response.arrayBuffer())
    }
    if(sha(bytes)!==spec.sha256)throw Error('Archive checksum mismatch for '+name)
    mkdirSync(dirname(dest),{recursive:true})
    const work=mkdtempSync(join(dirname(dest),'.glyph-'))
    try {
      const files=unzipSync(bytes)
      for(const [key,data] of Object.entries(files)){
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
      const candidate=join(work,spec.path)
      verify(candidate,{...spec,tree:spec.englishTree??spec.tree})
      renameSync(candidate,dest)
    }finally{rmSync(work,{recursive:true,force:true})}
  }
  console.log(name,'verified',spec.count,'files')
}
const {values,positionals}=parseArgs({allowPositionals:true,options:{
  only:{type:'string',multiple:true},local:{type:'string'},verify:{type:'boolean'}
}})
const names=values.only?[...values.only,...positionals]:positionals.length?positionals:Object.keys(manifest)
if(names.some(n=>!Object.hasOwn(manifest,n)))throw Error('Choose from runtime, inputs and results')
for(const name of new Set(names))await install(name,manifest[name],values)
