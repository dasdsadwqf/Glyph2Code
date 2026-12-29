// Plot2Code's planning strategy adapted to glyphs. Both stages use the public task.
import {component,implementation} from '../direct/index.mjs'
import {analysis,jsonField} from '../shared.mjs'

const guide = "Describe the reference glyph and plan its implementation before writing code. List the marks, each input field’s visual mapping, the geometry/scales and the edge cases. Return JSON with one string field \"plan\"."

export default {
  id:'plan', format:'json',
  prompt({rules,spec,note}) {
    if (note === undefined) return analysis(rules,spec,guide)
    const prompt = implementation({rules,spec})
    prompt.text += '\nImplement the requested component using this preliminary plan, verifying it against the reference.\n'+note
    return prompt
  },
  parseNote: text => jsonField(text,'plan',false),
  parse:component
}
