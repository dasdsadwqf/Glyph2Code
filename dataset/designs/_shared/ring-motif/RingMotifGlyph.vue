<script setup lang="ts">
import{computed}from'vue';import{ringMotifGeometry,type RingMotifData}from'./ring-motifs';
const props=defineProps<{data:RingMotifData}>();
const result=computed(()=>{try{return{g:ringMotifGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
const viewport=computed(()=>{const[x,y,width,height]=(result.value.g?.viewBox??'0 0 1 1').split(' ').map(Number);return{x,y,width,height};});
</script>
<template>
 <p v-if="result.error" role="status">{{result.error}}</p>
 <svg v-else :viewBox="result.g!.viewBox" role="img" aria-label="Ring Motifs network pattern glyph">
  <rect v-bind="viewport" fill="white"/>
  <g v-if="result.g!.visible" :transform="`translate(${data.center.join(' ')}) rotate(${data.rotation})`">
   <template v-if="data.kind==='clique'"><circle :r="result.g!.outerRadius" :fill="data.color" :fill-opacity="data.opacity" data-ring-body/><circle v-if="result.g!.innerRadius>0" :r="result.g!.innerRadius" fill="white" data-ring-hole/></template>
   <template v-else><rect :x="-result.g!.outerSide/2" :y="-result.g!.outerSide/2" :width="result.g!.outerSide" :height="result.g!.outerSide" :fill="data.color" :fill-opacity="data.opacity" data-ring-body/><rect v-if="result.g!.innerSide>0" :x="-result.g!.innerSide/2" :y="-result.g!.innerSide/2" :width="result.g!.innerSide" :height="result.g!.innerSide" fill="white" data-ring-hole/></template>
   <g v-for="(h,i) in result.g!.highlights" :key="i" :transform="`rotate(${h.rotation})`" fill="none" stroke-linecap="round" stroke-linejoin="round" data-ring-shared>
    <path :d="h.path" stroke="white" :stroke-width="data.casingWidth"/><path :d="h.path" :stroke="data.color" :stroke-width="data.highlightWidth"/>
   </g>
  </g>
 </svg>
</template>
