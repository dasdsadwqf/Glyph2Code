<script setup lang="ts">
import { computed } from 'vue';
import { windArrowGeometry, type WindArrowRecordData } from './wind-arrow-record';

const props = defineProps<{ data: WindArrowRecordData }>();
const result = computed(() => {
  try {
    return { geometry: windArrowGeometry(props.data), error: null };
  } catch (reason) {
    return { geometry: null, error: reason instanceof Error ? reason.message : String(reason) };
  }
});
</script>

<template>
  <svg v-if="result.geometry" xmlns="http://www.w3.org/2000/svg" overflow="hidden"
    :viewBox="`0 0 ${result.geometry.frame.join(' ')}`" role="img" aria-label="Horizontal wind vector glyph"
    data-wind-arrow-record :data-input-kind="data.inputKind" :data-wind-vector-state="result.geometry.state">
    <ellipse v-if="result.geometry.state === 'effectively-zero'" :cx="result.geometry.center[0]"
      :cy="result.geometry.center[1]" :rx="result.geometry.radii[0]" :ry="result.geometry.radii[1]"
      fill="black" data-wind-role="zero-marker" />
    <g v-else-if="result.geometry.arrow"
      :transform="`translate(${result.geometry.center.join(' ')}) rotate(${result.geometry.arrow.angle})`"
      fill="none" stroke="black" stroke-width="1.82" stroke-linecap="round" data-wind-role="vector-arrow">
      <line :x1="result.geometry.arrow.tail" y1="0" :x2="result.geometry.arrow.tip" y2="0" />
      <polyline :points="`${result.geometry.arrow.base},${-result.geometry.arrow.halfWidth} ${result.geometry.arrow.tip},0 ${result.geometry.arrow.base},${result.geometry.arrow.halfWidth}`" />
    </g>
    <text v-else :x="result.geometry.center[0]" :y="result.geometry.center[1]" text-anchor="middle"
      dominant-baseline="middle" font-size="12" fill="#555555" data-wind-role="unknown-vector">?</text>
  </svg>
  <p v-else role="alert">{{ result.error }}</p>
</template>
