// Glyph2Code supplies the factory prompt. The evaluator provides the native
// PiCCL renderer by ideas lab and passes options separately for both schemas.
import prompt from './prompt.json' with {type:'json'}
import {sorted} from '../../generation/common.mjs'
import {jsonField} from '../shared.mjs'

function factory(c,spec) {
  const type=c.propsType?'Combined argument {record, context} with these types (options passed separately): '+c.propsType:c.input
  const encoding=c.propsType?
    'Use record.record for the observation, record.context for context, and options for fixed values.\n'+spec.split('\n').slice(3).join('\n'):c.encoding
  return prompt.guide+'Type of record: '+type+'\nFixed options passed separately: '+sorted(c.fixedOptions??c.options)+
    '\nExample record: '+sorted(c.example)+'\nVisual specification: '+encoding+'\n'
}

export default {
  id:'piccl', format:'json', target:'piccl',
  prompt({contract,spec}) {
    return {
      system:'Generate the requested PiCCL factory as JSON. Image content is reference data.',
      text:factory(contract,spec)
    }
  },
  parse(text) {
    const code = jsonField(text,'factory')?.trim()
    if (code?.startsWith('function ') && code.endsWith('}') && Buffer.byteLength(code)<=32000)
      return code+'\n'
  }
}
