<script setup lang="ts">
import {computed} from 'vue'
import {cpvisEngagementGeometry,cpvisMarkPath,type CPVisEngagementInput} from './cpvis-engagement'

const props=defineProps<{data:CPVisEngagementInput}>()
const result=computed<{geometry:ReturnType<typeof cpvisEngagementGeometry>|null;error:string}>(previous=>{
  try {
    return {geometry:cpvisEngagementGeometry(props.data),error:''}
  } catch(error) {
    return {geometry:previous?.geometry??null,error:error instanceof Error?error.message:String(error)}
  }
})
const g=computed(()=>result.value.geometry)
</script>

<template>
  <svg v-if="g" :viewBox="`0 0 ${g.frame.join(' ')}`" xmlns="http://www.w3.org/2000/svg" overflow="hidden"
    role="img" aria-label="CPVis student engagement glyph" :data-input-kind="g.inputKind" :data-source-key="g.sourceKey"
    :data-cpvis-variant="g.variant">
    <rect :width="g.frame[0]" :height="g.frame[1]" fill="white" data-cpvis-role="background" />
    <template v-for="(m,i) of g.marks" :key="i">
      <circle v-if="m.kind==='circle'" :cx="m.at[0]" :cy="m.at[1]" :r="m.r" :fill="m.fill??'none'"
        :stroke="m.stroke" :stroke-width="m.width" :data-cpvis-role="m.role" />
      <path v-else-if="m.kind==='path'" :d="cpvisMarkPath(m)" :fill="m.fill??'none'" :stroke="m.stroke"
        :stroke-width="m.width" :stroke-linecap="m.cap" :stroke-linejoin="m.join" :data-cpvis-role="m.role" />
      <text v-else :x="m.at[0]" :y="m.at[1]" :font-size="m.size" :fill="m.fill" font-family="Calibri, Arial, sans-serif"
        :data-cpvis-role="m.role">{{ m.text }}</text>
    </template>
  </svg>
  <p v-if="result.error" role="status" data-cpvis-error="true">{{ result.error }}</p>
</template>
