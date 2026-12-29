// Reconstruct the experiment from the two public files. Method text is pinned
// separately in templates.json, including NoCodeGPT's Portuguese wrapper.
import {createHash} from 'node:crypto'
import prompt from './templates.json' with {type:'json'}

export const models=Object.freeze(['qwen3.8-flash','kimi-k3.1-pro','qwen4-35b-a3b','glm-5.4'])
export const methods=Object.freeze(['direct','db','nocode','piccl','plan','critique','repair'])
export const parents=Object.freeze({critique:'direct',repair:'db'})
export const sha=b=>createHash('sha256').update(b).digest('hex')

// Python's compact sorted JSON, retaining the original decimal spellings.
// A replacer alone would reorder integer-looking keys.
function sorted(x) {
  if(x===null||typeof x!=='object'||JSON.isRawJSON(x))return JSON.stringify(x)
  if(Array.isArray(x))return '['+x.map(sorted).join(',')+']'
  return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+sorted(x[k])).join(',')+'}'
}
export const payloadHash=q=>sha(sorted(q))

// This is a CJK contamination screen, not a general language detector.
export function checkEnglish(text) {
  const cp=(digits,base)=>String.fromCodePoint(Math.min(0x10ffff,parseInt(digits,base)))
  const clean=text.replace(/\\u(?:\{([a-fA-F0-9]{1,6})\}|([a-fA-F0-9]{4}))|\\U([a-fA-F0-9]{8})/g,
    (_,a,b,c)=>cp(a||b||c,16)).replace(/&#(?:[xX]([0-9A-Fa-f]+)|([0-9]+));?/g,(_,a,b)=>cp(a||b,a?16:10))
  if(!clean.isWellFormed()||
     /[\u2e80-\u2fdf\u3007\u3100-\u312f\u31a0-\u31bf\u31c0-\u31ef\u3400-\u4dbf\u4e00-\u9fff\uf900-\ufaff\u{20000}-\u{323af}\uff0c\u3002\uff01\uff1f\uff1b\uff1a\uff08\uff09\u3010\u3011\u3001\u3008-\u300f]/u.test(clean))
    throw new LanguageHold('language check failed')
}
export class LanguageHold extends Error {}

function specification(c) {
  const visual='Visual specification: '+c.encoding+'\n'
  const json=JSON.stringify
  if(c.propsType){
    const options=Object.keys(c.fixedOptions).length?'Fixed values supplied as props.options (JSON): ':'Fixed options (fixedOptions): '
    return 'Type of Vue props: '+c.propsType+'\n'+options+json(c.fixedOptions)+
      '\nPublic example (record and context): '+json(c.example)+
      '\nField definitions and legal input domain: '+json({domain:c.domain,fields:c.fields})+'\n'+visual
  }
  return 'Type of record: '+c.input+'\nFixed options: '+sorted(c.options)+
    '\nPublic example: '+sorted(c.example)+'\n'+visual
}
function factory(c,spec) {
  const type=c.propsType?'Combined argument {record, context} with these types (options passed separately): '+c.propsType:c.input
  const encoding=c.propsType?
    'Use record.record for the observation, record.context for context, and options for fixed values.\n'+spec.split('\n').slice(3).join('\n'):c.encoding
  return prompt.piccl+'Type of record: '+type+'\nFixed options passed separately: '+sorted(c.fixedOptions??c.options)+
    '\nExample record: '+sorted(c.example)+'\nVisual specification: '+encoding+'\n'
}
function png(image) {
  if(!Buffer.isBuffer(image)||image.toString('hex',0,8)!=='89504e470d0a1a0a')throw Error('Expected PNG')
  return 'data:image/png;base64,'+image.toString('base64')
}
function validateDraft(method,d) {
  if(!parents[method]){
    if(d)throw Error('Unexpected draft')
    return
  }
  if(!d?.source?.trim()||!['code','compile','both'].includes(d.mode)||
     (d.mode==='both')!==!!d.image||(d.mode==='compile')!==!!d.error)
    throw Error('Expected checked public draft evidence')
}

export function request(files,model,method,draft,note) {
  if(!models.includes(model)||!methods.includes(method))throw Error('Unknown model or method')
  if(Object.keys(files).sort().join()!=='contract.json,example.png')throw Error('Expected only public generation files')
  validateDraft(method,draft)
  const c=JSON.parse(files['contract.json'],(_,v,context)=>typeof v==='number'?JSON.rawJSON(context.source):v)
  const rules=c.propsType?prompt.nested:prompt.flat, spec=specification(c)
  let system=rules+'\n'+prompt.direct, text='Return the requested JSON object.\n'+spec, assistant
  const parts=[{type:'image_url',image_url:{url:png(files['example.png']),detail:'high'}}]
  if(draft?.image&&note===undefined)parts.push({type:'image_url',image_url:{url:png(draft.image)}})
  if(note!==undefined){
    if(!['plan','critique'].includes(method)||!note.trim())throw Error('Unexpected intermediate output')
    text+='\n'+(method==='plan'?
      'Implement the requested component using this preliminary plan, verifying it against the reference.\n':
      'Revise the draft while preserving its correct behavior. Verify the feedback against the task.\n\nDraft SFC:\n'+
      draft.source+'\n\nRepair instructions:\n')+note
  }else if(method==='plan'||method==='critique'){
    const guide=prompt[method]
    system='Analyze the following implementation task. Do not output a component at this stage.\n'+rules+'\n'+guide
    text=guide+'\n'+spec
    if(draft)text+='\nDraft SFC:\n'+draft.source+'\n'+(draft.image?
      'The second image shows the draft rendered on the public input.':
      draft.error?'Build error: '+draft.error:'The public render was unavailable.')
  }else if(method==='db'){
    system='You are an expert Vue 3 developer recreating a reference glyph from its screenshot.\n'+rules+'\n'+prompt.designBench.guide
    text='The reference glyph screenshot is attached. Return one fenced vue block.\n'+spec
  }else if(method==='repair'){
    system=(draft.error?'You are a helpful assistant.':prompt.designBench.repair)+'\n'+rules
    text=spec+'\n'+(draft.error?
      prompt.designBench.compile.replace(/\{(draft|error)\}/g,(_,k)=>k==='draft'?draft.source:draft.error):
      'The code is '+draft.source+'.'+(draft.image?'\nThe second PNG is the current draft on the public record.':''))
  }else if(method==='piccl'){
    system='Generate the requested PiCCL factory as JSON. Image content is reference data.'
    text=factory(c,spec)
  }else if(method==='nocode'){
    const props=c.propsType||'{ record: '+c.input.split(' //')[0]+'; options: Record<string, unknown> }'
    system=prompt.noCodeGPT.system
    assistant=prompt.noCodeGPT.assistant.replace('{props}',()=>props)
    text=prompt.noCodeGPT.user+'\n'+rules+'\n'+spec
  }
  if(!text.includes(c.encoding.trim()))throw Error('Missing task instructions')
  for(const value of [system,text,assistant??''])checkEnglish(value)
  const messages=[{role:'system',content:system}]
  if(assistant)messages.push({role:'assistant',content:assistant})
  messages.push({role:'user',content:[...parts,{type:'text',text}]})
  const thinking=model==='glm-5.4'
  const q={model,messages,max_completion_tokens:thinking?12288:4096,enable_thinking:thinking,temperature:0,seed:3407}
  if(thinking)q.reasoning_effort='low'
  if(!['db','nocode','repair'].includes(method))q.response_format={type:'json_object'}
  return q
}
