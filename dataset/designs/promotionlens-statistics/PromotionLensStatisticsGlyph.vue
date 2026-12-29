<script setup lang="ts">
import {computed} from 'vue'
import {promotionStatisticsGeometry,type PromotionStatisticsInput} from './promotionlens-statistics'

const props=defineProps<{data:PromotionStatisticsInput}>()
const result=computed<{geometry:ReturnType<typeof promotionStatisticsGeometry>|null;error:string}>(previous=>{
  try {
    return {geometry:promotionStatisticsGeometry(props.data),error:''}
  } catch(error) {
    return {geometry:previous?.geometry??null,error:error instanceof Error?error.message:String(error)}
  }
})
const g=computed(()=>result.value.geometry)
</script>

<template>
  <svg v-if="g" :viewBox="`0 0 ${g.frame.join(' ')}`" xmlns="http://www.w3.org/2000/svg" overflow="hidden"
    role="img" aria-label="PromotionLens product statistics glyph" :data-input-kind="g.inputKind" :data-source-key="g.sourceKey" :data-promotion-mode="g.mode">
    <rect :width="g.frame[0]" :height="g.frame[1]" :fill="g.background" data-promotion-background="true" />
    <g :transform="`matrix(${g.transform.join(' ')})`">
      <g :transform="`translate(${g.center.join(' ')})`">
        <path v-for="(p,i) of g.parts" :key="i" :d="p.d" :fill="p.color" :data-promotion-slot="p.slot"
          :data-promotion-role="p.role" :data-promotion-field="p.field" />
        <line v-for="s of g.separators" :key="s.angle" :x1="s.from.x" :y1="s.from.y" :x2="s.to.x" :y2="s.to.y"
          :stroke="s.color" :stroke-width="s.width" :data-promotion-separator="s.angle" />
      </g>
      <text v-for="l of g.labels" :key="l.text" :x="l.at[0]" :y="l.at[1]" :font-size="l.size" :fill="l.color"
        :font-family="l.role==='field'?'Noto Sans SemiCondensed, Arial, sans-serif':'Noto Sans, Arial, sans-serif'"
        :font-weight="l.role==='field'?900:400" :data-promotion-label="l.text" :data-label-role="l.role">{{ l.text }}</text>
    </g>
  </svg>
  <p v-if="result.error" role="status" data-promotion-error="true">{{ result.error }}</p>
</template>
