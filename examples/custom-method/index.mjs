import { registerMethod } from '../../experiments/methods/registry.mjs'
import { implementation, component } from '../../experiments/methods/direct/index.mjs'

// Reuse the Direct Vue format and strict parser, changing just the instruction.
registerMethod({
  id:'circles',
  format:'json',
  prompt(input) {
    const prompt = implementation(input)
    prompt.text += '\nCheck which fields control the centers and radii of any circular marks. Preserve every other mark.'
    return prompt
  },
  parse:component
})
