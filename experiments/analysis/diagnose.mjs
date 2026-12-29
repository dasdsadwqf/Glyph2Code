import {readFileSync} from 'node:fs'
import {failure,lambda,legacy,loadTask,prepare,sha} from '../../evaluation/inputs.mjs'
import {renderingMode} from '../../evaluation/rendering/groups.mjs'
import {kernel} from '../../evaluation/scoring/kernel.mjs'

// Keep the public example and all targeted probes in one backing decision.
// Their reference images must never share cache slots with ordinary draws.
export async function diagnose(session,taskName,jobs,probes){
  return session.enqueue(async()=>{
    const {name,ids,records:inputs}=probes
    const limit=name==='qball-raw'?129:128
    if(name!==taskName||!Array.isArray(ids)||!Array.isArray(inputs)||!ids.length||ids.length>limit||
       ids.length!==inputs.length||new Set(ids).size!==ids.length||
       ids.some(id=>typeof id!=='string'||!id||id==='public')||
       inputs.some(input=>!input||typeof input!=='object'||Array.isArray(input)))
      throw Error('Invalid diagnostic inputs for '+taskName)

    const task=loadTask(name)
    const records=[legacy(task,task.example,true),...inputs.map(input=>legacy(task,input))]
    const rows=[]
    let lane,ref,target
    for(const {path,decision,piccl=false,sourceSHA256} of jobs){
      if(path===null||decision==='compile_error'||decision==='factory_error'){
        rows.push({public:null,score:failure,loss:Array(ids.length).fill(failure)})
        continue
      }
      const bytes=readFileSync(path)
      if(sourceSHA256!==undefined&&sha(bytes)!==sourceSHA256)throw Error('Submission changed for '+name)
      const source=bytes.toString('utf8').replace(/^\uFEFF/,'')
      const {code}=piccl?{code:source}:await session.compile(source)
      if(!code)throw Error('Previously compiled submission failed for '+name)
      if(!ref){
        const {payload,key,code:refCode}=prepare(task,session.artwork)
        ref={payload,key,refCode,refMode:{name,spec:task.spec,semantic:task.semantic},
          options:{inline:task.meta.inlineImages,nested:task.nested}}
        ;[lane]=await session.workers(1)
      }
      const mode=renderingMode(task,source,piccl)
      const args=(record,index)=>({record:piccl?record:records[index],options:task.options})
      const example=args(task.example,0)
      const submitted=inputs.map((input,i)=>args(input,i+1))
      const reply=session.collect(await lane.send({...ref,kind:'diagnostic',mode,code,example,target,
        parts:[{start:0,records,submitted}]}))
      target??=reply.target
      const [{loss:[pub,...loss],failed}]=reply.parts
      if(loss.length!==ids.length)throw Error('Incomplete diagnostic result for '+name)
      rows.push({public:failed.includes(0)?null:pub,score:kernel.aggregate(loss,lambda,limit),loss})
    }
    return rows
  })
}
