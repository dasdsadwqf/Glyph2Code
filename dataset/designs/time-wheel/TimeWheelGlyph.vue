<script setup lang="ts">
import{computed}from'vue';
import{timeWheelGeometry,type TimeWheelData}from'./time-wheel';
const props=defineProps<{data:TimeWheelData}>();
const result=computed(()=>{try{return{geometry:timeWheelGeometry(props.data),error:''};}catch(e){return{geometry:null,error:String(e instanceof Error?e.message:e)};}});
</script>
<template>
  <p v-if="result.error" role="status">{{result.error}}</p>
  <svg v-else :viewBox="result.geometry!.viewBox" role="img" aria-label="Software time wheel glyph">
    <circle v-if="data.showTimeArrows" :cx="data.center[0]" :cy="data.center[1]" :r="data.arrowRadius" fill="none" stroke="black" stroke-width="1"/>
    <polyline v-for="(s,i) in result.geometry!.series" :key="i" :points="s.polyline" fill="none" :stroke="s.ink" :stroke-width="s.strokeWidth" stroke-linecap="round" stroke-linejoin="round" :data-series="i"><title>{{s.name}}</title></polyline>
    <polygon v-for="(points,i) in result.geometry!.arrows" :key="`a${i}`" :points="points" fill="black"/>
    <text v-if="data.label" :x="data.center[0]" :y="data.center[1]" text-anchor="middle" dominant-baseline="central" :font-family="data.labelBold?'Arial,sans-serif':'monospace'" :font-size="data.labelSize" :font-weight="data.labelBold?'bold':'normal'" fill="#111">{{data.label}}</text>
  </svg>
</template>
