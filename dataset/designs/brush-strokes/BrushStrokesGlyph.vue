<script setup lang="ts">
import { computed, useId } from 'vue';
import { brushStrokes, type BrushStrokesData } from './brushStrokes';
const props=defineProps<{data:BrushStrokesData}>();
const lines=computed(()=>brushStrokes(props.data));
const blurId=`brush-${useId().replaceAll(':','')}`;
</script>

<template>
  <svg :viewBox="`0 0 ${data.frame.join(' ')}`" overflow="hidden" role="img" aria-label="Multivariate stroke texture">
    <defs><filter :id="blurId" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="0.95" /></filter></defs>
    <rect :width="data.frame[0]" :height="data.frame[1]" fill="#000" />
    <g :filter="`url(#${blurId})`">
      <polyline v-for="(line,i) in lines" :key="i" :points="line.points" fill="none" :stroke="line.color"
        :stroke-width="line.width" :stroke-opacity="line.opacity" stroke-linecap="round" data-brush-filament />
    </g>
  </svg>
</template>
