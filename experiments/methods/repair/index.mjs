// One DesignBench repair of the shared DB draft. prompt.json records the
// upstream compile-error and display-repair templates used for this adaptation.
import prompt from './prompt.json' with {type:'json'}
import {vueBlock} from '../designbench/index.mjs'

export default {
  id:'repair', parent:'db', format:'text',
  prompt({rules,spec,draft}) {
    const system = draft.error ? 'You are a helpful assistant.' : prompt.repair
    const instruction = draft.error
      ? prompt.compile.replace(/\{(draft|error)\}/g,(_,key)=>key==='draft'?draft.source:draft.error)
      : 'The code is '+draft.source+'.'+(draft.image?'\nThe second PNG is the current draft on the public record.':'')
    return {system:system+'\n'+rules, text:spec+'\n'+instruction}
  },
  // DesignBench code/utils/cleanup.py uses [CODE] only for display repairs.
  parse(text,{mode}) {
    if (mode !== 'compile') {
      if (!text.includes('[CODE]')) return
      text = text.split('[CODE]').at(-1).split('[/CODE]')[0].trim()
    }
    const code = vueBlock(text)
    if (code) return code+'\n'
  }
}
