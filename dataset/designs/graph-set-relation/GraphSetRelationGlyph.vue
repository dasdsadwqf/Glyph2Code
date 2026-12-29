<script setup lang="ts">
import {computed} from 'vue'
import {graphSetRelationGeometry,type GraphSetRelationInput} from './graph-set-relation'

const props=defineProps<{data:GraphSetRelationInput}>()
const result=computed<{geometry:ReturnType<typeof graphSetRelationGeometry>|null;error:string}>(previous=>{
  try {
    return {geometry:graphSetRelationGeometry(props.data),error:''}
  } catch(error) {
    return {geometry:previous?.geometry??null,error:error instanceof Error?error.message:String(error)}
  }
})
const g=computed(()=>result.value.geometry)
</script>

<template>
  <svg v-if="g" :viewBox="`0 0 ${g.frame.join(' ')}`" xmlns="http://www.w3.org/2000/svg" overflow="hidden"
    role="img" aria-label="Graph distance and set overlap glyph" :data-input-kind="g.inputKind" :data-source-key="g.sourceKey" :data-graph-set-mode="g.mode">
    <rect :width="g.frame[0]" :height="g.frame[1]" fill="white" data-graph-set-background="true" />
    <g :transform="`matrix(${g.transform.join(' ')})`">
      <rect v-for="(r,i) of g.guides" :key="i" :x="r.bounds[0]" :y="r.bounds[1]" :width="r.bounds[2]" :height="r.bounds[3]"
        :fill="r.fill" data-graph-set-grid="true" />
      <polygon v-for="(a,i) of g.arrows" :key="i" :points="a.points.map(p=>p.join(',')).join(' ')" :fill="a.fill" data-graph-set-axis="true" />
      <g v-for="(d,i) of g.dots" :key="i" :data-graph-set-dot="i">
        <circle :cx="d.center[0]" :cy="d.center[1]" :r="g.style.radius" :fill="g.style.fill" :fill-opacity="g.style.fillOpacity" />
        <circle :cx="d.center[0]" :cy="d.center[1]" :r="g.style.radius+g.style.rimWidth/2" fill="none"
          :stroke="g.style.rimFill" :stroke-width="g.style.rimWidth" :stroke-opacity="g.style.rimOpacity" />
      </g>
      <rect v-for="(r,i) of g.histogram" :key="i" :x="r.bounds[0]" :y="r.bounds[1]" :width="r.bounds[2]" :height="r.bounds[3]"
        :fill="r.fill" :data-graph-set-band="r.level" :data-graph-set-column="r.column" />
      <polygon v-for="p of g.area" :key="p.level" :points="p.points" :fill="p.fill" :data-graph-set-band="p.level" />
      <rect v-for="(r,i) of g.legend" :key="i" :x="r.bounds[0]" :y="r.bounds[1]" :width="r.bounds[2]" :height="r.bounds[3]"
        :fill="r.fill" :stroke="r.stroke" :stroke-width="r.strokeWidth" data-graph-set-legend="true" />
      <text v-for="l of g.labels" :key="l.text" :transform="`translate(${l.at.join(' ')}) rotate(${l.angle})`"
        :font-size="l.size" :textLength="l.advance" lengthAdjust="spacingAndGlyphs" :fill="l.color"
        font-family="Myriad Pro, Calibri, Arial, sans-serif" :data-graph-set-label="l.text">{{ l.text }}</text>
    </g>
  </svg>
  <p v-if="result.error" role="status" data-graph-set-error="true">{{ result.error }}</p>
</template>
