import {checkEnglish, sha} from './requests.mjs'

const count=n=>Number.isSafeInteger(n)&&n>=0

// Confirm identity and account for a response *before* inspecting model text.
// A JSON-generation abort is the only known unmetered provider response.
export function receipt({status,body},requested,reserve){
  if(typeof body?.id!=='string'||!body.id.trim())throw Error('No provider request ID')
  const request=sha(body.id)
  if(status===400&&body.error?.code==='invalid_parameter_error'&&
     typeof body.error.message==='string'&&body.error.message.includes(
       'Model output became abnormal while generating a JSON response for response_format')){
    if(body.usage!=null||(body.model!=null&&body.model!==requested))throw Error('Unexpected abort details')
    return {request,requested,finish:'json_abort',cost:reserve}
  }
  if(status!==200||body.model!==requested)throw Error('Unexpected response or provider model')
  const usage=body.usage
  const input=usage?.prompt_tokens, output=usage?.completion_tokens, cost=usage?.total_tokens
  const reasoning=usage?.completion_tokens_details?.reasoning_tokens??0
  if(![input,output,cost,reasoning].every(count)||cost===0||cost!==input+output||cost>reserve||
     reasoning>output||output>(requested==='glm-5.4'?12288:4096)||
     (requested==='glm-5.4'&&output>4096&&!reasoning))
    throw Error('Invalid provider token accounting')
  if(!Array.isArray(body.choices)||body.choices.length!==1)throw Error('Expected exactly one choice')
  const choice=body.choices[0]
  let content=choice?.message?.content
  if(Array.isArray(content))content=content.map(x=>x?.text??'').join('')
  return {request,model:body.model,usage,cost,visible:output-reasoning,
    finish:choice?.finish_reason??null,text:typeof content==='string'?content:''}
}

function jsonField(text,field,single=true){
  let obj
  try{obj=JSON.parse(text)}catch{return}
  if(Array.isArray(obj)&&obj.length===1)obj=obj[0]
  if(typeof obj?.[field]==='string'&&(!single||Object.keys(obj).length===1)&&obj[field].trim())
    return obj[field]
}

// Match DesignBench's Vue extraction order and last matching fence. Repair
// requires [CODE] except in the compile-error branch (code/utils/cleanup.py).
function vueBlock(text){
  for(const lang of ['vue','javascript']){
    const marker='```'+lang
    const pos=text.lastIndexOf(marker)
    if(pos>=0)return text.slice(pos+marker.length).split(marker.slice(0,3))[0].trim()
  }
}

// NoCodeGPT fnCodeLanguage pairs the Nth file path with the Nth code block
// (tool_source_code/back-end/util.ts). Keep the path requirement even for a
// lone Vue block. Wrapper sensitivity analysis is separate from generation.
function authorView(text){
  const paths=text.match(/\/(?:front-end|back-end)\/.*\.(?:sql|ts|vue)/g)??[]
  const blocks=Array.from(text.matchAll(/\x60{3}(\w+)\n[\s\S]*?\n\x60{3}/g))
  const views=blocks.filter(([,language],i)=>['html','vue'].includes(language)&&
    paths[i]?.replaceAll('\x60','')==='/front-end/src/views/GlyphView.vue')
  if(views.length===1){
    const source=views[0][0].replace(/\x60{3}\w+/,'').replace(/\x60{3}/,'').trim()
    if(source.includes('<template>'))return source
  }
}

function extract(method,text,mode){
  if(method==='db'||method==='repair'){
    if(method==='repair'&&mode!=='compile'){
      if(!text.includes('[CODE]'))return
      text=text.split('[CODE]').at(-1).split('[/CODE]')[0].trim()
    }
    return vueBlock(text)
  }
  if(method==='nocode')return authorView(text)
  if(method==='piccl'){
    const code=jsonField(text,'factory')?.trim()
    if(code?.startsWith('function ')&&code.endsWith('}')&&Buffer.byteLength(code)<=32000)return code
    return
  }
  if(!['direct','plan','critique'].includes(method))throw Error('Unknown extraction method')
  const code=jsonField(text,'component')?.trim()
  if(code&&Buffer.byteLength(code)<=48000)return code
}

export function parseStage(method,{text='',finish,visible},{intermediate=false,mode}={}){
  checkEnglish(text)
  if(visible>4096)return {status:intermediate?'intermediate_budget':'visible_budget'}
  const valid=finish==='stop'&&text.trim()
  if(intermediate){
    const note=valid&&jsonField(text,method,false)
    if(!note)return {status:'intermediate_format'}
    checkEnglish(note)
    return {note}
  }
  const code=valid&&extract(method,text,mode)
  if(!code)return {status:'format_error'}
  checkEnglish(code)
  return {status:'generated',source:method==='db'?code:code+'\n'}
}
