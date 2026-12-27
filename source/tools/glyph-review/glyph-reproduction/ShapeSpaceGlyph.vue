<script setup lang="ts">
import {computed} from 'vue';
import {shapeSpaceGeometry,type ShapeSpaceData} from './shape-space';
const props=defineProps<{data:ShapeSpaceData}>();
const model=computed(()=>{try{return shapeSpaceGeometry(props.data);}catch{return undefined;}});
</script>
<template>
 <svg v-if="model" :viewBox="model.viewBox.join(' ')" role="img" aria-label="N-Gram 形状空间 glyph">
  <rect :x="model.viewBox[0]" :y="model.viewBox[1]" :width="model.viewBox[2]" :height="model.viewBox[3]" fill="white" />
  <polygon v-if="model.mode==='star'" :points="model.points.map(p=>p.join(',')).join(' ')" :fill="model.fill" data-ngram-star />
  <polygon v-else :points="model.profilePoints.map(p=>p.join(',')).join(' ')" :fill="model.fill" data-ngram-profile />
 </svg>
 <p v-else role="status">请检查序列、取值域和布局参数。</p>
</template>
