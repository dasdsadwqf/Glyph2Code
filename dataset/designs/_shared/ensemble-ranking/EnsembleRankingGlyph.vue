<script setup lang="ts">
import { computed } from 'vue';
import { rankingBars, type RankingRow } from './ensemble-ranking';

const props = defineProps<{ data: RankingRow; autoExtent?: boolean }>();
const bars = computed(() => rankingBars(props.data));
const viewBox = computed(() => {
  const [width, height] = props.data.frame;
  if (!props.autoExtent) return `0 0 ${width} ${height}`;
  const padding = props.data.mode === 'table' ? .8 : 0;
  const right = Math.max(width, ...bars.value.map(bar => bar.x + bar.width));
  const bottom = Math.max(height, ...bars.value.map(bar => bar.y + bar.height));
  return `${-padding} ${-padding} ${right + 2*padding} ${bottom + 2*padding}`;
});
const scoreX = computed(() => {
  const edges = props.data.columnEdges ?? [];
  return edges.length > 1 ? (edges[edges.length-1]! + edges[edges.length-2]!)/2 : 0;
});
</script>

<template>
  <svg role="img" aria-label="EnsembleLens ranking row" :viewBox="viewBox">
    <rect v-for="(bar,i) in bars" :key="i" v-bind="bar" data-ensemble-attribute />
    <template v-if="data.mode === 'table'">
      <line v-for="edge in data.columnEdges" :key="edge" :x1="edge" :x2="edge" y1="0" :y2="data.frame[1]"
        stroke="#242424" stroke-width="1.55" />
      <line x1="0" :x2="data.frame[0]" y1=".65" y2=".65" stroke="#242424" stroke-width="1.35" />
      <line x1="0" :x2="data.frame[0]" :y1="data.frame[1]-.65" :y2="data.frame[1]-.65"
        stroke="#242424" stroke-width="1.35" />
      <text :x="scoreX" :y="data.frame[1]/2" font-family="Arial, sans-serif" font-size="17"
        text-anchor="middle" dominant-baseline="central" fill="#121212">{{ data.score.toFixed(2) }}</text>
    </template>
  </svg>
</template>
