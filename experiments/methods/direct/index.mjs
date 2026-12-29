// Glyph2Code's single-call Vue baseline. Plan and Feedback share the final step.
import {jsonField} from '../shared.mjs'

const instruction = "Return a JSON object with exactly one string field named \"component\" containing the complete SFC."

export function implementation({rules,spec}) {
  return {
    system:rules+'\n'+instruction,
    text:'Return the requested JSON object.\n'+spec
  }
}

export function component(text) {
  const code = jsonField(text,'component')?.trim()
  if (code && Buffer.byteLength(code)<=48000) return code+'\n'
}

export default {
  id:'direct', format:'json',
  prompt:implementation,
  parse:component
}
