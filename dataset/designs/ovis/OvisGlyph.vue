<script setup lang="ts">
import {computed} from 'vue';import {ovisGeometry,type OvisData} from './ovis';
const props=defineProps<{data:OvisData}>();const model=computed(()=>{try{return ovisGeometry(props.data)}catch{return null}});
</script>
<template>
 <svg v-if="model" :viewBox="model.viewBox.join(' ')" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ovis bilateral distribution glyph">
  <rect :x="model.viewBox[0]" :y="model.viewBox[1]" :width="model.viewBox[2]" :height="model.viewBox[3]" fill="white"/>
  <path v-for="(s,i) in model.sides" :key="'pdf'+i" :d="s.path" :fill="s.fill" stroke="#81897e" :stroke-width="data.strokeWidth" stroke-linejoin="round" data-ovis-density/>
  <template v-for="(s,i) in model.sides" :key="'mean'+i"><line v-if="s.showMean" :x1="data.center" :x2="s.meanX" :y1="s.meanY" :y2="s.meanY" :stroke="data.meanColor??'#62665d'" :stroke-width="model.meanStrokeWidth" data-ovis-mean/></template>
 </svg>
 <p v-else role="status">Check distribution samples, risk probabilities and display range.</p>
</template>
