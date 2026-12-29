<script setup lang="ts">
import { computed } from 'vue'
import { projectTemporal, type TemporalSample } from '../_shared/temporal.ts'

const props = defineProps<{ samples: readonly TemporalSample[]; min: number; max: number }>()
const points = computed(() => projectTemporal(props.samples, props.min, props.max))
const sideLength = 1.34
</script>

<template>
  <svg viewBox="0 0 100 100" role="img" aria-label="Square dot time series">
    <rect x="1" y="1" width="98" height="98" fill="white" stroke="#c8c8c8" />
    <rect
      v-for="(point, index) in points"
      :key="index"
      :x="point.x - sideLength / 2"
      :y="point.y - sideLength / 2"
      :width="sideLength"
      :height="sideLength"
      fill="#000"
      data-channel="sample"
    />
  </svg>
</template>
