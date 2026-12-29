<script setup lang="ts">
import {computed}from 'vue';import {cowradarGeometry,type CowradarData}from './cowradar';const props=defineProps<{data:CowradarData}>();const model=computed(()=>{try{return cowradarGeometry(props.data)}catch{return null}});
</script>
<template>
 <svg v-if="model" :viewBox="model.viewBox.join(' ')" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="CoWRadar vessel segment glyph">
  <rect :x="model.viewBox[0]" :y="model.viewBox[1]" :width="model.viewBox[2]" :height="model.viewBox[3]" :fill="model.style.background"/>
  <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.radius" fill="none" :stroke="model.style.lengthColor" :stroke-width="data.radius*model.style.outerTrackRatio" :opacity="model.style.outerTrackOpacity"/>
  <circle :cx="data.center[0]" :cy="data.center[1]" :r="model.innerRadius" fill="none" :stroke="model.style.maximumColor" :stroke-width="data.radius*model.style.innerTrackRatio" :opacity="model.style.innerTrackOpacity"/>
  <path :d="model.lengthPath" :fill="model.style.lengthColor" data-vessel-length/>
  <path :d="model.maxPath" :fill="model.style.maximumColor" data-vessel-maximum/>
  <path :d="model.minPath" :fill="model.style.minimumColor" data-vessel-minimum/>
  <circle :cx="data.center[0]" :cy="data.center[1]" :r="model.holeRadius" :fill="model.style.background" :stroke="model.style.centerStroke" :stroke-width="data.radius*model.style.centerStrokeRatio"/>
 </svg>
 <p v-else role="status">Check vessel segment lengths, intensity bounds and reference scale.</p>
</template>
