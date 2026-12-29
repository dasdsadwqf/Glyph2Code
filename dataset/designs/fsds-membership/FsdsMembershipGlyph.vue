<script setup lang="ts">
import { computed } from 'vue';
import ComponentPieGlyph from '../component-membership/ComponentPieGlyph.vue';
import { fsdsSlices,fsdsFrame,type FsdsMembershipData } from './fsdsMembership';
const props=defineProps<{data:FsdsMembershipData}>();
const slices=computed(()=>fsdsSlices(props.data));
const frame=computed(()=>fsdsFrame(props.data));
const side=computed(()=>props.data.radius*100/48);
</script>
<template>
 <svg :viewBox="frame.join(' ')" role="img" aria-label="FS/DS scenario membership glyph">
  <rect :x="frame[0]" :y="frame[1]" :width="frame[2]" :height="frame[3]" fill="white" />
  <ComponentPieGlyph :x="data.center[0]-side/2" :y="data.center[1]-side/2" :width="side" :height="side"
   :slices="slices" :fill-radius="1" outline separators :line-width="data.strokeWidth*48/data.radius" overflow="visible" aria-hidden="true" />
 </svg>
</template>
