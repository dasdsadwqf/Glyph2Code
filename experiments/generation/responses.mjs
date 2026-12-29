import {checkEnglish} from './common.mjs'
import {methodFor} from '../methods/registry.mjs'
import {visibleTokens} from '../models/dashscope.mjs'

export {receipt} from '../models/dashscope.mjs'

export function parseStage(method,{text='',finish,visible},{intermediate=false,mode}={}) {
  const adapter = methodFor(method)
  checkEnglish(text)
  if (visible > visibleTokens) return {status:intermediate?'intermediate_budget':'visible_budget'}
  const valid = finish==='stop' && text.trim()
  if (intermediate) {
    const note = valid && adapter.parseNote?.(text)
    if (!note) return {status:'intermediate_format'}
    checkEnglish(note)
    return {note}
  }
  const source = valid && adapter.parse(text,{mode})
  if (!source) return {status:'format_error'}
  checkEnglish(source)
  return {status:'generated',source}
}
