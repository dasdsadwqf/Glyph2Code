<script setup lang="ts">
import{computed,useId}from'vue';
import{edgeAttributesGeometry,type EdgeAttributesData}from'./edge-attributes';
const props=defineProps<{data:EdgeAttributesData}>();
const id='edge-'+useId().replace(/[^a-zA-Z0-9_-]/g,'');
const result=computed(()=>{try{return{geometry:edgeAttributesGeometry(props.data),error:''};}catch(e){return{geometry:null,error:String(e instanceof Error?e.message:e)};}});
</script>
<template>
  <p v-if="result.error" role="status">{{result.error}}</p>
  <svg v-else :viewBox="result.geometry!.viewBox" role="img" aria-label="Edge attribute uncertainty glyph">
    <defs v-if="result.geometry!.blur>0">
      <filter :id="id" filterUnits="userSpaceOnUse" :x="result.geometry!.filterBox[0]" :y="result.geometry!.filterBox[1]" :width="result.geometry!.filterBox[2]" :height="result.geometry!.filterBox[3]" color-interpolation-filters="sRGB"><feGaussianBlur :stdDeviation="result.geometry!.blur"/></filter>
    </defs>
    <rect v-for="(r,i) in result.geometry!.checkers" :key="`c${i}`" :x="r.x" :y="r.y" :width="r.width" :height="r.height" :fill="r.color" data-context="checkerboard"/>
    <g :opacity="result.geometry!.opacity" :filter="result.geometry!.blur>0?`url(#${id})`:undefined" data-channel="edge-attributes">
      <rect v-for="(r,i) in result.geometry!.segments" :key="i" :x="r.x" :y="result.geometry!.y" :width="r.width" :height="result.geometry!.width" :fill="result.geometry!.color"/>
    </g>
  </svg>
</template>
