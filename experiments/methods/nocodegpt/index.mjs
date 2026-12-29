// NoCodeGPT Feature prompt with a typed stub and the Portuguese task wrapper.
// prompt.json identifies the original database entry and revision.
import prompt from './prompt.json' with {type:'json'}

// NoCodeGPT fnCodeLanguage pairs the Nth file path with the Nth code block
// (tool_source_code/back-end/util.ts). Keep the path requirement even for a
// lone Vue block. Wrapper sensitivity analysis is separate from generation.
function authorView(text){
  const paths=text.match(/\/(?:front-end|back-end)\/.*\.(?:sql|ts|vue)/g)??[]
  const blocks=Array.from(text.matchAll(/\x60{3}(\w+)\n[\s\S]*?\n\x60{3}/g))
  const views=blocks.filter(([,language],i)=>['html','vue'].includes(language)&&
    paths[i]?.replaceAll('\x60','')==='/front-end/src/views/GlyphView.vue')
  if(views.length===1){
    const source=views[0][0].replace(/\x60{3}\w+/,'').replace(/\x60{3}/,'').trim()
    if(source.includes('<template>'))return source
  }
}

export default {
  id:'nocode', format:'text',
  prompt({contract:c, rules, spec}) {
    const props = c.propsType || '{ record: '+c.input.split(' //')[0]+'; options: Record<string, unknown> }'
    return {
      system:prompt.system,
      assistant:prompt.assistant.replace('{props}',()=>props),
      text:prompt.user+'\n'+rules+'\n'+spec
    }
  },
  parse(text) {
    const code = authorView(text)
    if (code) return code+'\n'
  }
}
