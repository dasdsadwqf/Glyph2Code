<script setup lang="ts">
import{computed,useId}from'vue';
import{contactSpatialGeometry,type ContactSpatialData}from'./contact-spatial';
const props=defineProps<{data:ContactSpatialData}>(),id='contact-spatial-'+useId().replace(/[^a-zA-Z0-9_-]/g,'');
const result=computed(()=>{try{return{g:contactSpatialGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template>
  <p v-if="result.error" role="status">{{result.error}}</p>
  <svg v-else :viewBox="result.g!.viewBox" role="img" aria-label="Industrial contact arrow in three dimensions">
    <defs>
      <linearGradient :id="`${id}-shaft`" x1="0" y1="0" x2="0" y2="1"><stop v-for="(offset,i) in [0,.26,.56,1]" :key="i" :offset="offset" :stop-color="result.g!.shaftPaint[i]"/></linearGradient>
      <linearGradient :id="`${id}-head`" x1=".17" y1="0" x2=".74" y2="1"><stop v-for="(offset,i) in [0,.30,.53,1]" :key="i" :offset="offset" :stop-color="result.g!.headPaint[i]"/></linearGradient>
    </defs>
    <g v-if="result.g!.visible" :transform="`translate(${data.tail.join(' ')}) rotate(${data.bearing})`" :opacity="result.g!.opacity" data-contact-spatial :data-level="result.g!.level">
      <path :d="result.g!.geometry.shaft" :fill="`url(#${id}-shaft)`"/>
      <g :transform="`translate(${result.g!.arrow.shaftLength} 0)`">
        <path :d="result.g!.geometry.head" :fill="`url(#${id}-head)`"/>
        <ellipse v-if="result.g!.showBase" :rx="result.g!.arrow.headRadius*data.baseSize.endAspect" :ry="result.g!.arrow.headRadius" :fill="result.g!.color" fill-opacity=".16" :stroke="result.g!.color" stroke-opacity=".35" stroke-width=".8" data-contact-cone-base/>
      </g>
    </g>
  </svg>
</template>
