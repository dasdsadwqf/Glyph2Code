<script setup lang="ts">
import { computed } from 'vue'
import { richTelepointerGeometry, type RichTelepointerInput } from './rich-telepointer'

const props=defineProps<{data:RichTelepointerInput}>()
const result=computed<{geometry:ReturnType<typeof richTelepointerGeometry>|null;error:string}>(previous=>{
  try {
    return {geometry:richTelepointerGeometry(props.data),error:''}
  } catch (error) {
    return {geometry:previous?.geometry ?? null,error:error instanceof Error?error.message:String(error)}
  }
})
const g=computed(()=>result.value.geometry)
</script>

<template>
  <svg v-if="g" :viewBox="`0 0 ${g.frame.join(' ')}`" xmlns="http://www.w3.org/2000/svg" overflow="hidden"
    role="img" aria-label="Rich Telepointer information glyph" :data-input-kind="g.inputKind"
    :data-source-key="g.sourceKey" :data-state="g.state" :data-age="g.age" :data-pointer-name="g.name"
    :data-tool-identity="g.toolIdentity" :data-pointer-size="g.renderedActivitySize?.join(' ')">
    <rect :width="g.frame[0]" :height="g.frame[1]" fill="white" data-telepointer-background />
    <path v-for="(shape,i) in g.shapes" :key="`${shape.role}-${i}`" :d="shape.d" :fill="shape.fill"
      :stroke="shape.stroke" :stroke-width="shape.width" stroke-linejoin="round" stroke-linecap="round"
      :data-telepointer-role="shape.role" />
    <text v-for="label in g.labels" :key="label.role" :x="label.bounds[0]" :y="label.bounds[3]"
      :font-size="(label.bounds[3]-label.bounds[1])*1.30" :font-weight="label.role==='name'?700:600"
      :textLength="label.bounds[2]-label.bounds[0]" lengthAdjust="spacingAndGlyphs" font-family="Arial, sans-serif"
      :fill="label.fill" :data-telepointer-label="label.role">{{ label.text }}</text>
  </svg>
  <p v-if="result.error" role="status" data-telepointer-error>{{ result.error }}</p>
</template>
