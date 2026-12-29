<script setup lang="ts">
import {computed} from 'vue';
import {racquetEditorGeometry,type RacquetEditorInput} from './racquet-editor';

const props=defineProps<{data:RacquetEditorInput}>();
const model=computed(()=>{
  try {return {result:racquetEditorGeometry(props.data),error:''};}
  catch(error) {return {result:null,error:error instanceof Error ? error.message : String(error)};}
});
const xy=(points:readonly (readonly [number,number])[])=>points.map(point=>point.join(',')).join(' ');
</script>

<template>
  <svg v-if="model.result" :viewBox="`0 0 ${data.layout.frame.join(' ')}`" overflow="hidden"
    role="img" aria-label="Stroke editing preview" data-racquet-editor :data-input-kind="data.inputKind" :data-state="model.result.state">
    <g>
      <circle :cx="data.layout.center[0]" :cy="data.layout.center[1]" :r="data.layout.radius" fill="none"
        :stroke="data.layout.colors.track"
        :stroke-width="data.layout.ringWidth" data-editor-role="track" />
      <path v-if="model.result.arc" :d="model.result.arc" fill="none" :stroke="data.layout.colors.active"
        :stroke-width="data.layout.ringWidth" data-editor-role="position" />
      <path :d="`M0 ${-data.layout.frame[1]}V${data.layout.frame[1]}M${-data.layout.frame[0]} 0H${data.layout.frame[0]}`"
        :transform="`translate(${data.layout.center.join(' ')})`"
        fill="none" stroke="#ffffff" :stroke-width="data.layout.gap" />
    </g>
    <rect v-for="(bar,index) in model.result.bars" :key="index" v-bind="bar" :fill="data.layout.colors.bar" data-editor-role="bar" />
    <circle v-if="model.result.circleRadius!==null" :cx="data.layout.center[0]" :cy="data.layout.center[1]"
      :r="model.result.circleRadius" fill="none" :stroke="data.layout.colors.shape" :stroke-width="data.layout.shapeWidth"
      data-editor-role="technique" />
    <polyline v-for="(path,index) in model.result.outlines" :key="index" :points="xy(path)" fill="none"
      :stroke="data.layout.colors.shape" :stroke-width="data.layout.shapeWidth" stroke-linecap="round"
      stroke-linejoin="round" data-editor-role="technique" />
  </svg>
  <p v-else role="status">{{ model.error }}</p>
</template>
