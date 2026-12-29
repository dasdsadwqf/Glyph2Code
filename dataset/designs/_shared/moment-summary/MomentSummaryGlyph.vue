<script setup lang="ts">
import{computed}from'vue';import{momentSummaryGeometry,type MomentSummaryData}from'../moment-summary';
const props=defineProps<{data:MomentSummaryData}>();const result=computed(()=>{try{return{g:momentSummaryGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template>
 <p v-if="result.error" role="status">{{result.error}}</p>
 <svg v-else :viewBox="result.g!.viewBox" role="img" aria-label="Statistical moment summary glyph" :overflow="data.cropToFrame?'hidden':'visible'">
  <template v-if="data.show.histogram"><rect v-for="(bin,i) in result.g!.histogram" :key="i" :x="bin.x" :y="bin.y" :width="bin.width" :height="bin.height" :fill="bin.fill" :stroke="bin.fill" :stroke-width="data.histogramStroke??0" :data-moment-bin="i"/></template>
  <path v-if="data.show.axis" :d="result.g!.axis" stroke="#8b9d97" :stroke-width="data.strokeWidth*.65" fill="none"/>
  <template v-if="data.show.box"><path v-for="(path,i) in result.g!.box" :key="i" :d="path" stroke="#3a3a3a" :stroke-width="data.strokeWidth" fill="none" stroke-linecap="round" data-moment-quartile/></template>
  <path v-if="data.show.mean" :d="result.g!.mean" :stroke="data.colorMode==='detail'?'#9b1313':'#78523a'" :stroke-width="data.meanStrokeWidth" fill="none" stroke-linecap="round" data-moment-mean/>
  <path v-if="data.show.median" :d="result.g!.median" stroke="#3a3a3a" :stroke-width="data.strokeWidth" fill="none" stroke-linecap="round" data-moment-median/>
  <template v-if="data.show.sigma"><path v-for="(mark,i) in result.g!.sigmaMarks" :key="i" :d="mark.path" stroke="#04134e" :stroke-width="data.strokeWidth*1.5" fill="none" data-moment-sigma/></template>
  <template v-if="data.show.kurtosis"><path v-for="(mark,i) in result.g!.kurtosis" :key="i" :d="mark.path" stroke="#09032d" :stroke-width="data.strokeWidth*1.5" :fill="mark.filled?'#09032d':'none'" stroke-linejoin="round" data-moment-kurtosis/></template>
  <path v-if="data.show.skew&&result.g!.skew" :d="result.g!.skew.path" fill="#ffae36" stroke="#16434b" :stroke-width="data.strokeWidth" data-moment-skew/>
  <path v-if="data.show.tailing&&result.g!.tailing" :d="result.g!.tailing.path" fill="#edff10" stroke="#050e08" :stroke-width="data.strokeWidth" data-moment-tailing/>
 </svg>
</template>
