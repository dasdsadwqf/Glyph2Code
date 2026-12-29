// DesignBench screenshot generation adapted to the benchmark's Vue props.
// prompt.json identifies the source revision. Repair reuses this exact draft.
import prompt from './prompt.json' with {type:'json'}

// Match DesignBench's Vue extraction order and last matching fence.
export function vueBlock(text){
  for(const lang of ['vue','javascript']){
    const marker='```'+lang
    const pos=text.lastIndexOf(marker)
    if(pos>=0)return text.slice(pos+marker.length).split(marker.slice(0,3))[0].trim()
  }
}

export default {
  id:'db', format:'text',
  prompt({rules,spec}) {
    return {
      system:'You are an expert Vue 3 developer recreating a reference glyph from its screenshot.\n'+rules+'\n'+prompt.guide,
      text:'The reference glyph screenshot is attached. Return one fenced vue block.\n'+spec
    }
  },
  // The original DB draft has no trailing newline. Repair receives these bytes.
  parse:vueBlock
}
