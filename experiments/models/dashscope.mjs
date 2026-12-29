import {sha} from '../generation/common.mjs'
import config from './config.json' with {type:'json'}

export const models = Object.freeze(Object.keys(config.models))
export const visibleTokens = config.visibleTokens

function profile(model) {
  if (!models.includes(model)) throw Error('Unknown model')
  return config.models[model]
}

export function completion(model, messages, format) {
  const {max_completion_tokens, enable_thinking, reasoning_effort} = profile(model)
  const q = {model, messages, max_completion_tokens, enable_thinking,
    temperature:config.temperature, seed:config.seed}
  if (reasoning_effort) q.reasoning_effort = reasoning_effort
  if (format === 'json') q.response_format = {type:'json_object'}
  return q
}

const count=n=>Number.isSafeInteger(n)&&n>=0

// Confirm identity and account for a response *before* inspecting model text.
// A JSON-generation abort is the only known unmetered provider response.
export function receipt({status,body},requested,reserve){
  const settings = profile(requested)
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
     reasoning>output||output>settings.max_completion_tokens||
     (settings.enable_thinking&&output>visibleTokens&&!reasoning))
    throw Error('Invalid provider token accounting')
  if(!Array.isArray(body.choices)||body.choices.length!==1)throw Error('Expected exactly one choice')
  const choice=body.choices[0]
  let content=choice?.message?.content
  if(Array.isArray(content))content=content.map(x=>x?.text??'').join('')
  return {request,model:body.model,usage,cost,visible:output-reasoning,
    finish:choice?.finish_reason??null,text:typeof content==='string'?content:''}
}

// Paid transport. The credential stays in this process and is never serialized
// with claims, previews, or errors. Never follow redirects or retry a POST.
export function configureProvider(base,key) {
  if(!/^https:\/\/(?:[a-z0-9.-]+\.maas\.aliyuncs\.com|dashscope\.aliyuncs\.com)\/compatible-mode\/v1\/?$/.test(base??''))
    throw Error('Set DASHSCOPE_BASE_URL to a supported HTTPS Bailian compatible-mode/v1 endpoint')
  if(typeof key!=='string'||!/^[!-~]{17,}$/.test(key))throw Error('Set DASHSCOPE_API_KEY in the environment')
  const endpoint=base.replace(/\/$/,'')+'/chat/completions'
  const send=async q=>{
    const data=JSON.stringify(q)
    if(data.includes(key))throw Error('Invalid request content')
    const response=await fetch(endpoint,{
      method:'POST',redirect:'error',signal:AbortSignal.timeout(420000),
      headers:{'content-type':'application/json','authorization':'Bearer '+key},
      body:data
    })
    if(![200,400].includes(response.status)){
      await response.body?.cancel()
      return {status:response.status}
    }
    const raw=await response.json()
    // Keep the original visible answer and billing evidence, never hidden reasoning.
    const body=response.status===200?
      {id:raw.id,model:raw.model,usage:raw.usage,choices:raw.choices?.map(c=>({
        finish_reason:c.finish_reason,message:{content:c.message?.content}}))}:
      {id:raw.id,model:raw.model,usage:raw.usage,error:{code:raw.error?.code,message:raw.error?.message}}
    if(JSON.stringify(body).includes(key))throw Error('Credential echo blocked')
    return {status:response.status,body}
  }
  return {endpoint,send}
}
