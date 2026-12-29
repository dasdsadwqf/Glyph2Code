<script setup lang="ts">
import {computed} from 'vue';
import {summaryGeometry,type StatisticalSummaryData} from '../_shared/statistical-summary';
const props=defineProps<{data:StatisticalSummaryData}>();
const result=computed(()=>{try{return {model:summaryGeometry(props.data),error:''};}catch(e){return {model:undefined,error:String(e instanceof Error?e.message:e)};}});
const model=computed(()=>result.value.model);
</script>
<template>
 <svg :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="Data-driven statistical summary glyph">
  <rect :width="data.frame[0]" :height="data.frame[1]" fill="white" />
  <template v-if="model?.kind==='bullet' && data.kind==='bullet'">
   <rect v-for="(band,i) in model.bands" :key="i" v-bind="band" />
   <rect v-bind="model.measure" :fill="data.fill" data-summary-measure />
   <line :x1="model.target[0]" :y1="model.target[1]" :x2="model.target[2]" :y2="model.target[3]" :stroke="data.targetColor" :stroke-width="data.targetWidth" data-summary-target />
  </template>
  <template v-else-if="model?.kind==='box' && data.kind==='box'">
   <line v-for="(line,i) in [model.whisker,...model.caps]" :key="i" :x1="line[0]" :y1="line[1]" :x2="line[2]" :y2="line[3]" :stroke="data.stroke" :stroke-width="data.strokeWidth" />
   <rect v-bind="model.box" :fill="data.fill" data-summary-box />
   <line :x1="model.median[0]" :y1="model.median[1]" :x2="model.median[2]" :y2="model.median[3]" stroke="white" :stroke-width="data.strokeWidth" data-summary-median />
  </template>
  <template v-else-if="model?.kind==='violin' && data.kind==='violin'">
   <path :d="model.path" :fill="data.fill" data-summary-density />
   <line :x1="model.summary.whisker[0]" :y1="model.summary.whisker[1]" :x2="model.summary.whisker[2]" :y2="model.summary.whisker[3]" :stroke="data.stroke" :stroke-width="data.strokeWidth" />
   <rect v-bind="model.summary.box" fill="black" />
   <circle :cx="model.medianPoint[0]" :cy="model.medianPoint[1]" :r="data.medianRadius" fill="white" />
  </template>
  <text v-if="result.error" :data-reference-error="result.error" x="4" y="18" font-size="12" fill="#a22">Check value order and range</text>
 </svg>
</template>
