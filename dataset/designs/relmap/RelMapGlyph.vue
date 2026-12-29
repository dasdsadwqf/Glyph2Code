<script setup lang="ts">
import{computed,useId}from'vue';import{relMapGeometry,type RelMapData}from'./relmap';const props=defineProps<{data:RelMapData;fitViewport?:boolean}>();const id=useId().replace(/[^a-zA-Z0-9_-]/g,'');const result=computed(()=>{try{return{g:relMapGeometry(props.data,props.fitViewport),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template>
 <p v-if="result.error" role="status">{{result.error}}</p>
 <svg v-else :viewBox="result.g!.viewBox" role="img" aria-label="RelMap reliability glyph" overflow="visible">
  <template v-if="data.hatch">
   <defs><pattern :id="id+'-hatch'" patternUnits="userSpaceOnUse" :width="data.hatch.pitch" height="1" :x="data.hatch.phase??0" patternTransform="rotate(45)"><path :d="`M${data.hatch.pitch/2} 0V1`" stroke="black" :stroke-width="data.hatch.strokeWidth"/></pattern></defs>
   <rect :x="data.hatch.box[0]" :y="data.hatch.box[1]" :width="data.hatch.box[2]" :height="data.hatch.box[3]" :fill="`url(#${id}-hatch)`" :opacity="result.g!.hatchOpacity" data-rel-hatch/>
   <text v-if="data.hatch.density===null" :x="data.hatch.box[0]+8" :y="data.hatch.box[1]+18" fill="#777" :font-size="Math.max(10,data.hatch.box[2]*.03)" data-rel-density-unknown>Unknown density</text>
   <rect v-if="data.hatch.borderWidth" :x="data.hatch.box[0]" :y="data.hatch.box[1]" :width="data.hatch.box[2]" :height="data.hatch.box[3]" fill="none" stroke="#bdbec0" :stroke-width="data.hatch.borderWidth" data-rel-hatch-border/>
   <path v-if="result.g!.auxiliary && result.g!.hatchOpacity>0 && data.hatch.haloWidth>0" :d="result.g!.auxiliary" fill="white" stroke="white" :stroke-width="data.hatch.haloWidth" stroke-linejoin="round" data-rel-halo/>
  </template>
  <path v-if="result.g!.auxiliary" :d="result.g!.auxiliary" fill="#bdbec0" data-rel-auxiliary/>
  <path v-if="result.g!.primary" :d="result.g!.primary" fill="none" stroke="#6d6e71" :stroke-width="data.strokeWidth" stroke-linecap="round" stroke-linejoin="miter" data-rel-primary/>
  <line v-if="data.showBaseline" v-bind="result.g!.baseline" stroke="#939598" :stroke-width="data.strokeWidth*.4" :stroke-dasharray="`${data.strokeWidth} ${data.strokeWidth}`" data-rel-baseline/>
 </svg>
</template>
