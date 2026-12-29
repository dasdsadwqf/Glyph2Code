<script lang="ts">
import scale from './splom-scale.json';
export type SplomClass = keyof typeof scale;
</script>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ classCode: SplomClass; strength: number; palette: 'matrix' | 'legend' }>();
const positions = [[1, 0], [0, 0], [0, 1], [1, 1]];
const style = computed(() => scale[props.classCode]);
const fill = computed(() => {
  const value = Number.isFinite(props.strength) ? Math.min(1, Math.max(0, props.strength)) : 0;
  const channels = style.value[props.palette].map(base => Math.round(255-(255-base)*value));
  return `rgb(${channels.join(', ')})`;
});
</script>

<template>
  <svg viewBox="0 0 2 2" role="img" aria-label="Glyph SPLOM logical dependency glyph" shape-rendering="crispEdges">
    <rect width="2" height="2" fill="white" />
    <template v-for="([x, y], i) in positions" :key="i">
      <rect v-if="style.mask[i] === '1'" :x="x" :y="y" width="1" height="1"
        :fill="fill" :data-quadrant="i+1" />
    </template>
  </svg>
</template>
