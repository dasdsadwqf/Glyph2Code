<script setup lang="ts">
import { computed } from 'vue';
import { sampleFill } from '../_shared/networkTimeseries';
import alphabet from './pathvis-study-font.json';

const { data } = defineProps<{ data: { nodeIndex: number; sampleValue: number } }>();
const legal = computed(() => Number.isInteger(data.nodeIndex) && data.nodeIndex>=1 && data.nodeIndex<=50
  && Number.isFinite(data.sampleValue) && Math.abs(data.sampleValue)<=10);
const fill = computed(() => sampleFill(data.sampleValue, [25.5,25.5]));
const label = computed(() => `N${data.nodeIndex}`);
const lettering = computed(() => Array.from(label.value).flatMap((symbol, index) => {
  const rows = alphabet[symbol as keyof typeof alphabet];
  const x = index === 0 ? 11 : 12+index*5;
  return rows.flatMap((row,y) => Array.from(row, (cell,j) =>
    cell === '1' ? `M${x+j} ${7+y}h1v1h-1z` : '').filter(Boolean));
}).join(''));
</script>

<template>
  <p v-if="!legal" role="status">Node number must be 1–50 as an integer, with values at each time in −10 to 10.</p>
  <svg v-else viewBox="0 0 52 26" role="img" :aria-label="`PathVis Nodes ${label}`">
    <ellipse cx="26" cy="13" rx="22.2" ry="10" :fill="fill" data-pathvis-value />
    <path :d="lettering" fill="black" shape-rendering="crispEdges" :data-pathvis-id="label" />
  </svg>
</template>
