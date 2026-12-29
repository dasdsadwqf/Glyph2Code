<script setup lang="ts">
import {computed} from 'vue';import {qtonsGeometry,type QtonsData} from './qtons';const props=defineProps<{data:QtonsData}>();const model=computed(()=>{try{return qtonsGeometry(props.data)}catch{return null}});
</script>
<template>
 <svg v-if="model" :viewBox="model.viewBox.join(' ')" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="QTonS quantitative texture glyph">
  <rect :x="model.viewBox[0]" :y="model.viewBox[1]" :width="model.viewBox[2]" :height="model.viewBox[3]" :fill="data.background" data-display-mat/>
  <line v-for="(line,i) in model.lines" :key="i" :x1="line[0]" :y1="line[1]" :x2="line[2]" :y2="line[3]" :stroke="model.fill" :stroke-width="model.width" stroke-linecap="butt" data-qtons-hatch/>
  <circle v-if="['dot','disk'].includes(model.kind)" :cx="data.center[0]" :cy="data.center[1]" :r="model.radius" :fill="model.fill" data-qtons-disk/>
  <circle v-if="model.kind==='ring'" :cx="data.center[0]" :cy="data.center[1]" :r="(model.radius+model.innerRadius)/2" fill="none" :stroke="model.fill" :stroke-width="model.radius-model.innerRadius" data-qtons-ring/>
  <rect v-if="model.kind==='dash'" :x="data.center[0]-model.width/2" :y="data.center[1]-model.height/2" :width="model.width" :height="model.height" :fill="model.fill" data-qtons-dash/>
  <polygon v-if="model.kind==='diamond'" :points="model.diamond.map(p=>p.join(',')).join(' ')" :fill="model.fill" data-qtons-diamond/>
 </svg>
 <p v-else role="status">Check quantities, texture sequence and display dimensions.</p>
</template>
