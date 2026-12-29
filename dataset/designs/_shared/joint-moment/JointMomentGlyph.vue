<script setup lang="ts">
import{computed}from'vue';import{jointMomentGeometry,type JointMomentData}from'./joint-moments';const props=defineProps<{data:JointMomentData}>();const r=computed(()=>{try{return{g:jointMomentGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template>
 <p v-if="r.error" role="status">{{r.error}}</p>
 <svg v-else :viewBox="r.g!.viewBox" role="img" aria-label="Joint statistical moment glyph">
  <g :fill="data.fill" :stroke="data.stroke" :stroke-width="data.strokeWidth" :fill-opacity="data.fillOpacity" :stroke-opacity="data.strokeOpacity" stroke-linejoin="round">
   <template v-if="data.kind==='covariance'"><ellipse v-if="r.g!.ellipse!.ry>0" :cx="data.center[0]" :cy="data.center[1]" :rx="r.g!.ellipse!.rx" :ry="r.g!.ellipse!.ry" :transform="`rotate(${r.g!.ellipse!.angle} ${data.center.join(' ')})`" data-joint-covariance/><line v-else :x1="data.center[0]-r.g!.ellipse!.rx" :y1="data.center[1]" :x2="data.center[0]+r.g!.ellipse!.rx" :y2="data.center[1]" :transform="`rotate(${r.g!.ellipse!.angle} ${data.center.join(' ')})`" data-joint-covariance/></template>
   <polygon v-else-if="r.g!.arrow.length" :points="r.g!.arrow.join(' ')" data-joint-skew/>
  </g>
 </svg>
</template>
