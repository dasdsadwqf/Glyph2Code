<script setup lang="ts">
import{computed,useId}from'vue';import{conceptThreadGeometry,type ConceptThreadData}from'../_shared/concept-thread';
const props=defineProps<{data:ConceptThreadData}>(),clip=useId();const result=computed(()=>{try{return{g:conceptThreadGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template>
 <svg v-if="result.g" :viewBox="result.g.viewBox.join(' ')" :data-empty-concept="result.g.empty" role="img" aria-label="ConceptThread concept glyph">
  <defs><clipPath :id="clip"><ellipse :cx="result.g.center[0]" :cy="result.g.center[1]" :rx="result.g.radius" :ry="result.g.radius*result.g.aspect"/></clipPath></defs>
  <ellipse v-if="data.mode==='radial'" :cx="result.g.center[0]" :cy="result.g.center[1]" :rx="result.g.radius" :ry="result.g.radius*result.g.aspect" :fill="result.g.color" data-concept-core/>
  <g :transform="result.g.sectorTransform"><path v-for="s in result.g.sectors" :key="s.channel+':'+s.id" :d="s.path" :fill="s.color" stroke="#ffffff" :stroke-width="data.separation" :data-concept-channel="s.channel" :data-concept-sector="s.id"/></g>
  <circle v-for="m in result.g.associationMarkers" :key="m.id" :cx="m.x" :cy="m.y" :r="m.size" :fill="m.color" :data-concept-current="m.id"/>
  <path v-if="data.mode==='radial'&&result.g.signalPath" :d="result.g.signalPath" fill="none" :stroke="data.lineColor" :stroke-width="data.lineWidth" stroke-linecap="round" stroke-linejoin="round" :clip-path="`url(#${clip})`" data-concept-signal/>
  <path v-if="data.mode==='pie'&&result.g.contourPath" :d="result.g.contourPath" fill="none" :stroke="data.contourColor" :stroke-width="data.contourWidth" stroke-linecap="round" stroke-linejoin="round" data-concept-contour/>
 </svg>
 <p v-else role="status">{{result.error}}</p>
</template>
