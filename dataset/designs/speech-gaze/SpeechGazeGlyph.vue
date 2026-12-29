<script setup lang="ts">
import {computed} from 'vue';
import {speechGazeGeometry,type SpeechGazeData} from './speech-gaze';
const props=defineProps<{data:SpeechGazeData}>();
const model=computed(()=>speechGazeGeometry(props.data));
</script>
<template>
 <svg :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="SpeechMirror gaze heatmap glyph">
  <rect :width="data.frame[0]" :height="data.frame[1]" fill="white" />
  <path v-for="cell in model.cells" :key="`${cell.ring}/${cell.sector}`" :d="cell.path" fill="black" :fill-opacity="cell.opacity" :data-gaze-cell="`${cell.ring}/${cell.sector}`" />
  <g fill="none" :stroke="data.gridColor" :stroke-width="data.gridWidth">
   <circle v-for="(radius,i) in model.rings" :key="i" :cx="data.center[0]" :cy="data.center[1]" :r="radius" data-gaze-ring />
   <line v-for="(end,i) in model.spokes" :key="`s${i}`" :x1="data.center[0]" :y1="data.center[1]" :x2="end.x" :y2="end.y" data-gaze-spoke />
  </g>
 </svg>
</template>
