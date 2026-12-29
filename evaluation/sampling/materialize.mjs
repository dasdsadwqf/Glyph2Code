// Materialize exact Vue props separately from public generation inputs.
import {existsSync,mkdirSync,readFileSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {parseArgs} from 'node:util'
import {allTasks,runTasks,defaultWorkers,protocol} from './regenerate.mjs'

const spec=protocol.read('scripts/assets.json').inputs
const aliases=spec.valueAliases
export function archiveLabels(directory){
  const styles=new Set()
  for(const [name,mapping] of Object.entries(aliases)){
    const file=join(directory,name+'.json')
    if(!existsSync(file))continue
    const text=readFileSync(file,'utf8')
    if(Object.keys(mapping).some(k=>text.includes(JSON.stringify(k))))styles.add('archive')
    if(Object.values(mapping).some(k=>text.includes(JSON.stringify(k))))styles.add('english')
  }
  if(styles.size>1)throw Error('Mixed category labels. Regenerate into a new output directory.')
  return styles.has('archive')
}
export function materialize({name,body},directory,check,archive){
  const file=join(directory,name+'.json')
  if(archive)for(const [old,label] of Object.entries(aliases[name]??{}))
    body=body.replaceAll(JSON.stringify(label),JSON.stringify(old))
  if(check||existsSync(file)){
    if(!Buffer.from(body).equals(readFileSync(file)))throw Error('File mismatch: '+name)
  }else writeFileSync(file,body,{flag:'wx'})
}
export async function materializeAll({check=false,output=join(protocol.root,spec.path),workers=defaultWorkers}={}){
  const dest=resolve(output),names=allTasks()
  if(!check)mkdirSync(dest,{recursive:true})
  const archive=archiveLabels(dest)
  if(archive&&!check&&names.some(name=>!existsSync(join(dest,name+'.json'))))
    throw Error('Incomplete archive input pack. Regenerate in a new directory.')
  const result=await runTasks(names,workers,true,row=>materialize(row,dest,check,archive))
  return result.reduce((total,row)=>total+row.count,0)
}
if(import.meta.main){
  const {values}=parseArgs({options:{check:{type:'boolean'},output:{type:'string'},workers:{type:'string'}}})
  const count=await materializeAll({...values,workers:Number(values.workers??defaultWorkers)})
  console.log(values.check?'Verified':'Materialized',count,'ordered inputs.')
}
