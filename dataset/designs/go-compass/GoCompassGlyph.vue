<script setup lang="ts">
import{computed}from'vue';import{goCompassGeometry,type GoCompassData}from'./go-compass';
const props=defineProps<{data:GoCompassData}>();const result=computed(()=>{try{return{g:goCompassGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template>
 <p v-if="result.error" role="status">{{result.error}}</p>
 <svg v-else :viewBox="result.g!.viewBox" role="img" aria-label="GO-Compass gene information glyph">
  <g :transform="result.g!.transform">
   <rect :width="data.body[0]" :height="data.body[1]" :fill="result.g!.background" data-go-size/>
   <rect v-if="result.g!.showBar" v-bind="result.g!.bar" :fill="result.g!.foreground" data-go-presence/>
   <line :x2="data.body[0]" stroke="white" :stroke-width="data.borderWidth"/>
   <polygon v-if="result.g!.flag" :points="result.g!.flag" :fill="result.g!.foreground" data-go-signal/>
   <rect v-if="result.g!.flag" v-bind="result.g!.post" :fill="result.g!.foreground"/>
   <line :y1="-.5*data.body[1]/10" :y2="data.body[1]" stroke="white" :stroke-width="data.borderWidth"/>
  </g>
 </svg>
</template>
