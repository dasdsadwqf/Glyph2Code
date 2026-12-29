<script setup lang="ts">
import{computed}from'vue';import ConceptThreadGlyph from'../concept-thread/ConceptThreadGlyph.vue';import{symptomRoseGeometry,type SymptomRoseData}from'./symptom-rose';
const props=defineProps<{data:SymptomRoseData}>();const result=computed(()=>{try{return{g:symptomRoseGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template>
 <svg v-if="result.g" :viewBox="result.g.viewBox.join(' ')" :data-empty-group="result.g.emptyGroup" :data-unknown-slots="result.g.unknown.join(',')" :data-imputed-scores="result.g.imputedCount" role="img" aria-label="Symptom time series rose glyph">
  <title>{{data.inputKind==='ratings'?'Mean patient score':'Estimated from display. Patient scores unknown'}} · {{result.g.emptyGroup?'Known empty group':result.g.unknown.length?'Some time intervals unknown':'Complete time interval'}}.</title>
  <g :opacity="data.opacity"><ConceptThreadGlyph :data="result.g.body" :x="result.g.bodyViewBox[0]" :y="result.g.bodyViewBox[1]" :width="result.g.bodyViewBox[2]" :height="result.g.bodyViewBox[3]"/></g>
  <text v-for="m in result.g.unknownMarks" :key="m.index" :x="m.x" :y="m.y" text-anchor="middle" dominant-baseline="central" :font-size="Math.max(5,data.radius*.25)" fill="#777777" :data-symptom-unknown="m.index">?</text>
  <text v-if="result.g.label" :x="result.g.label.position[0]" :y="result.g.label.position[1]" :text-anchor="result.g.label.anchor" :font-family="result.g.label.fontFamily" :font-size="result.g.label.fontSize" :font-weight="result.g.label.fontWeight" :fill="result.g.label.color" data-symptom-label>{{result.g.label.text}}</text>
 </svg>
 <p v-else role="status">{{result.error}}</p>
</template>
