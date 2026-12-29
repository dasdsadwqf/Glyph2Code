<script setup lang="ts">
import {computed} from 'vue'
import {subspaceIndexGeometry,type SubspaceIndexInput} from './subspace-index'

const props=defineProps<{data:SubspaceIndexInput}>()
const result=computed<{geometry:ReturnType<typeof subspaceIndexGeometry>|null;error:string}>(previous=>{
  try {
    return {geometry:subspaceIndexGeometry(props.data),error:''}
  } catch(error) {
    return {geometry:previous?.geometry??null,error:error instanceof Error?error.message:String(error)}
  }
})
const g=computed(()=>result.value.geometry)
</script>

<template>
  <svg v-if="g" :viewBox="`0 0 ${g.frame.join(' ')}`" xmlns="http://www.w3.org/2000/svg" overflow="hidden"
    role="img" aria-label="Subspace dimension index glyph" :data-input-kind="g.inputKind" :data-source-key="g.sourceKey" :data-subspace-count="g.count">
    <rect :width="g.frame[0]" :height="g.frame[1]" fill="white" data-subspace-background="true" />
    <rect v-for="(p,i) of g.grid" :key="i" :x="p.bounds[0]" :y="p.bounds[1]" :width="p.bounds[2]" :height="p.bounds[3]"
      :fill="p.fill" data-subspace-grid="true" />
    <rect v-for="c of g.cells" :key="c.index" :x="c.paintBounds[0]" :y="c.paintBounds[1]" :width="c.paintBounds[2]"
      :height="c.paintBounds[3]" :fill="c.present ? g.selectedFill : 'none'"
      :stroke="g.inputKind==='record' && !c.present?'#dfdfdf':undefined"
      :data-subspace-index="c.index" :data-subspace-present="c.present" />
    <rect v-for="(p,i) of g.seam" :key="i" :x="p.bounds[0]" :y="p.bounds[1]" :width="p.bounds[2]" :height="p.bounds[3]"
      :fill="p.fill" data-subspace-plot-rim="true" />
    <ellipse v-for="(m,i) of g.markerClusters" :key="i" :cx="m.center[0]" :cy="m.center[1]" :rx="m.radii[0]" :ry="m.radii[1]"
      :fill="m.fill" data-subspace-adjacent-plot-ink="true" />
  </svg>
  <p v-if="result.error" role="status" data-subspace-error="true">{{ result.error }}</p>
</template>
