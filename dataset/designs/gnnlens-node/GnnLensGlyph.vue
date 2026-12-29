<script setup lang="ts">
import{computed}from'vue';import{gnnLensGeometry,type GnnLensData}from'./gnnlens';
const props=defineProps<{data:GnnLensData}>();
const result=computed(()=>{try{return{g:gnnLensGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template>
 <p v-if="result.error" role="status">{{result.error}}</p>
 <svg v-else :viewBox="result.g!.viewBox" role="img" aria-label="GNNLens class prediction glyph">
  <g :opacity="data.opacity">
   <path v-for="(s,i) in result.g!.sectors" :key="i" :d="s.path" :fill="s.color" :data-gnnlens-model="i"><title>{{s.model}} · {{s.label}}</title></path>
   <g v-if="result.g!.sectors.length>1 && data.separatorWidth>0" :stroke="data.separatorColor" :stroke-width="data.separatorWidth">
    <line v-for="(s,i) in result.g!.sectors" :key="i" :x1="data.center[0]+result.g!.middleRadius*Math.cos(s.start*Math.PI/180)" :y1="data.center[1]+result.g!.middleRadius*Math.sin(s.start*Math.PI/180)" :x2="data.center[0]+result.g!.radius*Math.cos(s.start*Math.PI/180)" :y2="data.center[1]+result.g!.radius*Math.sin(s.start*Math.PI/180)"/>
   </g>
   <circle :cx="data.center[0]" :cy="data.center[1]" :r="result.g!.middleRadius" :fill="data.separatorColor"/>
   <circle :cx="data.center[0]" :cy="data.center[1]" :r="result.g!.innerRadius" :fill="result.g!.centerColor" data-gnnlens-truth><title>Ground truth class · {{data.groundTruth}}</title></circle>
  </g>
 </svg>
</template>
