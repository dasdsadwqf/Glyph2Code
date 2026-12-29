<script setup lang="ts">
import{computed}from'vue';import{eevoGuidanceGeometry,eevoArrowStyle,type EevoGuidanceData}from'./eevo-guidance';const props=defineProps<{data:EevoGuidanceData}>();const result=computed(()=>{try{return{g:eevoGuidanceGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template>
 <p v-if="result.error" role="status">{{result.error}}</p>
 <svg v-else :viewBox="result.g!.viewBox" role="img" aria-label="EEVO threshold recommendation cell">
  <title>{{result.g!.embeddingName}} · {{data.recommendation}}</title>
  <rect :x="data.box[0]" :y="data.box[1]" :width="data.box[2]" :height="data.box[3]" :fill="result.g!.background" data-eevo-identity/>
  <path v-if="result.g!.arrowPath" :d="result.g!.arrowPath" :fill="eevoArrowStyle.fill" :data-head-count="result.g!.heads.length" :data-direction="data.recommendation" data-eevo-arrow/>
  <text v-if="result.g!.unknown" :x="result.g!.center[0]" :y="result.g!.center[1]" :font-size="data.box[3]*.38" fill="#555" text-anchor="middle" dominant-baseline="central" data-eevo-unknown>?</text>
 </svg>
</template>
