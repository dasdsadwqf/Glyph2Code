<script setup lang="ts">
import { computed } from 'vue';
import { materialEncoding, type MaterialMode } from '../material-granularity';

const props = defineProps<{ level: number; mode: MaterialMode }>();
const model = computed(() => materialEncoding(props.mode, props.level));
</script>

<template>
  <svg viewBox="-27 -25 54 50" role="img" aria-label="Material granularity glyph">
    <polygon v-for="(shape, i) in model.polygons" :key="'polygon'+i" :fill="shape.fill"
      :points="shape.points.map(point => point.join(',')).join(' ')" />
    <circle v-for="(shape, i) in model.circles" :key="'circle'+i" v-bind="shape" stroke-width=".85" />
    <path v-for="(shape, i) in model.paths" :key="'path'+i" v-bind="shape" stroke-width=".85" />
    <text v-if="model.text" x="0" y="4" text-anchor="middle" fill="white"
      font-size="14" font-family="Arial, sans-serif" font-weight="700">{{ model.text }}</text>
  </svg>
</template>
