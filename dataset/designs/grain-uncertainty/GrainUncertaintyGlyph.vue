<script setup lang="ts">
import {computed} from 'vue'
import {grainUncertaintyGeometry,type GrainUncertaintyInput} from './grain-uncertainty'

const props=defineProps<{data:GrainUncertaintyInput}>()
const result=computed<{geometry:ReturnType<typeof grainUncertaintyGeometry>|null;error:string}>(previous=>{
  try {
    return {geometry:grainUncertaintyGeometry(props.data),error:''}
  } catch(error) {
    return {geometry:previous?.geometry??null,error:error instanceof Error?error.message:String(error)}
  }
})
const g=computed(()=>result.value.geometry)
</script>

<template>
  <svg v-if="g" :viewBox="`0 0 ${g.frame.join(' ')}`" xmlns="http://www.w3.org/2000/svg" overflow="hidden"
    role="img" aria-label="Hierarchical link uncertainty grain glyph" :data-input-kind="g.inputKind" :data-source-key="g.sourceKey"
    :data-grain-rank="g.rank??'unknown'" :data-grain-mark-count="g.markCount">
    <rect :width="g.frame[0]" :height="g.frame[1]" fill="white" data-grain-background="true" />
    <line v-if="g.pattern" :x1="g.line.from[0]" :y1="g.line.from[1]" :x2="g.line.to[0]" :y2="g.line.to[1]"
      :transform="`matrix(${g.transform.join(' ')})`" :stroke="g.line.color" :stroke-width="g.line.width"
      :stroke-dasharray="`${g.pattern.dash} ${g.pattern.gap}`" stroke-linecap="butt" data-grain-line="true" />
  </svg>
  <p v-if="result.error" role="status" data-grain-error="true">{{ result.error }}</p>
</template>
