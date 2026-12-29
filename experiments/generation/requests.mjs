// Only the public contract and example enter generation.
import {methodFor} from '../methods/registry.mjs'
import vue from '../methods/vue.json' with {type:'json'}
import {completion,models} from '../models/dashscope.mjs'
import {checkEnglish,sorted} from './common.mjs'

export {models}
export {methods,parents} from '../methods/registry.mjs'
export {checkEnglish,LanguageHold,payloadHash,sha} from './common.mjs'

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

function png(image) {
  if(!Buffer.isBuffer(image)||image.toString('hex',0,8)!=='89504e470d0a1a0a')throw Error('Expected PNG')
  return 'data:image/png;base64,'+image.toString('base64')
}
function validateDraft(parent,d) {
  if(!parent){
    if(d)throw Error('Unexpected draft')
    return
  }
  if(!d?.source?.trim()||!['code','compile','both'].includes(d.mode)||
     (d.mode==='both')!==!!d.image||(d.mode==='compile')!==!!d.error)
    throw Error('Expected checked public draft evidence')
}

export function request(files,model,method,draft,note) {
  const adapter = methodFor(method)
  if (!models.includes(model)) throw Error('Unknown model')
  if (Object.keys(files).sort().join() !== 'contract.json,example.png')
    throw Error('Expected only public generation files')
  validateDraft(adapter.parent,draft)
  if (note !== undefined && (!adapter.parseNote || !note.trim()))
    throw Error('Unexpected intermediate output')
  const contract = JSON.parse(files['contract.json'],(_,v,context) =>
    typeof v==='number' ? JSON.rawJSON(context.source) : v)
  const rules = contract.propsType ? vue.nested : vue.flat
  const spec = specification(contract)
  const {system,text,assistant} = adapter.prompt({contract,rules,spec,draft,note})
  if (!text.includes(contract.encoding.trim())) throw Error('Missing task instructions')
  for (const value of [system,text,assistant??'']) checkEnglish(value)

  const parts = [{type:'image_url',image_url:{url:png(files['example.png']),detail:'high'}}]
  if (draft?.image && note===undefined) parts.push({type:'image_url',image_url:{url:png(draft.image)}})
  const messages = [{role:'system',content:system}]
  if (assistant) messages.push({role:'assistant',content:assistant})
  messages.push({role:'user',content:[...parts,{type:'text',text}]})
  return completion(model,messages,adapter.format)
}
