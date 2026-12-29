<script setup lang="ts">
import{computed}from'vue';import{contoviGeometry,type ContoviData}from'./contovi';const props=defineProps<{data:ContoviData}>();const result=computed(()=>{try{return{g:contoviGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template>
 <p v-if="result.error" role="status">{{result.error}}</p>
 <svg v-else :viewBox="result.g!.viewBox" role="img" aria-label="ConToVi utterance glyph" overflow="visible">
  <path :d="result.g!.reason.path" :fill="result.g!.reason.fill" data-contovi-reason/>
  <path :d="result.g!.conclusion.path" :fill="result.g!.conclusion.fill" data-contovi-conclusion/>
  <line v-if="result.g!.radius>0" v-bind="result.g!.tick" stroke="#bfbfbf" :stroke-width="data.tickWidth"/>
  <circle v-if="result.g!.radius>0" :cx="data.center[0]" :cy="data.center[1]" :r="result.g!.radius" fill="white"/>
  <template v-for="(sector,i) in result.g!.sectors" :key="i"><path v-if="sector.present" :d="sector.path" :fill="sector.fill" :data-contovi-stance="i"/></template>
  <circle v-if="result.g!.radius>0" :cx="data.center[0]" :cy="data.center[1]" :r="result.g!.radius" fill="none" stroke="#555555" :stroke-width="data.strokeWidth" data-contovi-body/>
 </svg>
</template>
