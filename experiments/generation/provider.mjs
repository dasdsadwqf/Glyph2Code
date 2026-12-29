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
