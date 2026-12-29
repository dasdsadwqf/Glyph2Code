<script setup lang="ts">
import{computed}from'vue';
import{adjustmentGeometry,type AdjustmentData}from'./distance-adjustment';
const props=withDefaults(defineProps<AdjustmentData>(),{showCenter:true});
const result=computed(()=>{try{return{geometry:adjustmentGeometry(props),error:''};}catch(e){return{geometry:null,error:String(e instanceof Error?e.message:e)};}});
</script>
<template>
  <p v-if="result.error" role="status">{{result.error}}</p>
  <svg v-else :viewBox="`0 0 ${frame.join(' ')}`" role="img" aria-label="Map distance adjustment glyph">
    <template v-if="baseline">
      <line :x1="baseline.start[0]" :y1="baseline.start[1]" :x2="baseline.end[0]" :y2="baseline.end[1]" :stroke="baseline.ink" :stroke-width="baseline.strokeWidth"/>
      <circle :cx="baseline.start[0]" :cy="baseline.start[1]" :r="baseline.radius" fill="#343434"/>
      <circle :cx="baseline.end[0]" :cy="baseline.end[1]" :r="baseline.radius" :fill="selected?'white':'#343434'" :stroke="selected?'black':undefined" :stroke-width="selected?baseline.radius*.3:undefined"/>
    </template>
    <g :transform="`translate(${center.join(' ')}) rotate(${angle})`" data-channel="distance-error">
      <polygon v-for="(points,i) in result.geometry!.polygons" :key="`p${i}`" :points="points" :fill="ink"/>
      <polyline v-for="(points,i) in result.geometry!.lines" :key="`l${i}`" :points="points" fill="none" :stroke="ink" :stroke-width="strokeWidth" stroke-linecap="round" stroke-linejoin="round"/>
      <circle v-if="result.geometry!.showCenter" r="2.6" :fill="ink"/>
    </g>
  </svg>
</template>
