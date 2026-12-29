<script setup lang="ts">
import {computed} from 'vue';
import {flowSuperquadricFaces,flowSuperquadricPaint,type FlowSuperquadricData} from './flow-superquadric';
const props=defineProps<{data:FlowSuperquadricData}>();
const model=computed(()=>flowSuperquadricFaces(props.data));
</script>
<template>
 <svg :viewBox="model.viewport.join(' ')" role="img" aria-label="Flow field shape superquadric glyph">
  <g :transform="`translate(${data.center.join(' ')})`">
   <polygon v-for="(face,i) in model.faces" :key="i" :points="face.points" :fill="flowSuperquadricPaint(data,face.shade)"
    :stroke="flowSuperquadricPaint(data,face.shade)" stroke-width=".14" stroke-linejoin="round" data-flow-superquadric-face />
  </g>
 </svg>
</template>
