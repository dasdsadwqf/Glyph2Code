<script setup lang="ts">
import { computed } from 'vue';
import { axisEndpoints, type TensorlineEllipse } from './tensorline-ellipse';

const props = defineProps<{ data: TensorlineEllipse }>();
const major = computed(() => Math.max(0, Number(props.data.major) || 0));
const minor = computed(() => Math.max(0, Math.min(major.value, Number(props.data.minor) || 0)));
const bearing = computed(() => Number(props.data.bearing) || 0);
const endpoints = computed(() => axisEndpoints(bearing.value, props.data.axisOffset,
  major.value * props.data.axisRatio, props.data.axisCenter));
</script>

<template>
  <svg :viewBox="data.frame.join(' ')" role="img" aria-label="Tensorlines diffusion ellipse">
    <g fill="none" stroke="blue" :stroke-width="data.strokeWidth">
      <ellipse cx="0" cy="0" :rx="major" :ry="minor" :transform="`rotate(${bearing})`" />
      <line :x1="endpoints[0][0]" :y1="endpoints[0][1]" :x2="endpoints[1][0]" :y2="endpoints[1][1]" />
    </g>
  </svg>
</template>
