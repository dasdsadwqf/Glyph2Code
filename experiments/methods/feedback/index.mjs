// MatPlotAgent-style critique adapted to Vue. Review the shared Direct draft
// before asking for one revision using the original source and critique.
import {component,implementation} from '../direct/index.mjs'
import {analysis,jsonField} from '../shared.mjs'

const guide = "Review the supplied draft implementation against the task. Treat the public draft render, when attached, as evidence of what that implementation produced. Diagnose missing marks, wrong scales or data-to-mark mappings and give specific repairs in priority order. Review both generalization and appearance. Return JSON with one string field \"critique\". Do not rewrite the component in this response."

export default {
  id:'critique', parent:'direct', format:'json',
  prompt({rules,spec,draft,note}) {
    if (note === undefined) {
      const prompt = analysis(rules,spec,guide)
      prompt.text += '\nDraft SFC:\n'+draft.source+'\n'+(draft.image?
        'The second image shows the draft rendered on the public input.':
        draft.error?'Build error: '+draft.error:'The public render was unavailable.')
      return prompt
    }
    const prompt = implementation({rules,spec})
    prompt.text += '\nRevise the draft while preserving its correct behavior. Verify the feedback against the task.\n\nDraft SFC:\n'+
      draft.source+'\n\nRepair instructions:\n'+note
    return prompt
  },
  parseNote: text => jsonField(text,'critique',false),
  parse:component
}
