<script setup lang="ts">
import {computed} from 'vue';
import {keywordMapGeometry,type KeywordMapData} from './keywordmap';
const props=defineProps<{data:KeywordMapData}>();
const model=computed(()=>keywordMapGeometry(props.data));
</script>
<template>
 <svg :viewBox="model.viewport.join(' ')" role="img" aria-label="KeywordMap three-attribute ranking glyph">
  <rect :x="model.viewport[0]" :y="model.viewport[1]" :width="model.viewport[2]" :height="model.viewport[3]" fill="white" />
  <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.radius" :fill="data.background" :stroke="data.outline" :stroke-width="data.outlineWidth" data-keywordmap-frame />
  <polygon :points="model.polygon" :fill="data.color" data-keywordmap-ranks />
  <circle v-for="(point,i) in model.vertices" :key="i" :cx="point.x" :cy="point.y" :r="data.markerRadius" :fill="data.markerColor" :data-keywordmap-marker="i" />
 </svg>
</template>
