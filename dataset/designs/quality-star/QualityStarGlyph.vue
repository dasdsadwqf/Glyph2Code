<script setup lang="ts">
import {computed} from 'vue';
import {qualityStarGeometry,type QualityStarData} from './quality-star';
const props=defineProps<{data:QualityStarData}>();
const geometry=computed(()=>qualityStarGeometry(props.data));
</script>
<template>
  <svg :viewBox="geometry.viewport.join(' ')" role="img" aria-label="Value and record quality star glyph">
    <rect :x="geometry.viewport[0]" :y="geometry.viewport[1]" :width="geometry.viewport[2]" :height="geometry.viewport[3]" fill="#000" />
    <template v-for="(axis,i) in geometry.axes" :key="i">
      <line v-if="axis.visible" :x1="data.center[0]" :y1="data.center[1]" :x2="axis.point.x" :y2="axis.point.y"
        :stroke="data.axisColor" :stroke-width="axis.width" stroke-linecap="butt" :data-quality-axis="i" />
    </template>
    <polygon :points="geometry.polygon" fill="none" :stroke="geometry.recordColor" :stroke-width="data.perimeterWidth"
      stroke-linejoin="round" data-quality-perimeter />
  </svg>
</template>
