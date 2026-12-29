<script setup lang="ts">
import { computed } from 'vue';
import { clusterHighlights, similarityColor, trendPath, type TemporalClusterData } from './temporalCluster';

const props = defineProps<{ data: TemporalClusterData }>();
const active = computed(() => `rgb(${similarityColor(props.data.active).join(' ')})`);
const comparison = computed(() => props.data.comparison === null ? null
  : `rgb(${similarityColor(props.data.comparison).join(' ')})`);
const style = computed(() => {
  const [x,y,w,h] = props.data.tile;
  const inset = 2.4;
  return {
    second: `${x},${y} ${x+w},${y} ${x+w},${y+h}`,
    trace: trendPath(props.data.values, [x+inset,y+inset,w-2*inset,h-2*inset]),
    edge: props.data.highlight ? clusterHighlights[props.data.highlight] : '#19271a',
  };
});
</script>

<template>
  <svg :viewBox="`0 0 ${data.reference[2]} ${data.reference[3]}`" role="img" aria-label="Dynamic network time-series cluster glyph">
    <rect :x="data.tile[0]" :y="data.tile[1]" :width="data.tile[2]" :height="data.tile[3]"
      :fill="active" data-similarity-active />
    <polygon v-if="comparison" :points="style.second" :fill="comparison" data-similarity-comparison />
    <path :d="style.trace" fill="none" stroke="#1f5521" :stroke-width="data.panel==='network' ? 1.45 : 1.7"
      stroke-linejoin="round" stroke-linecap="round" data-temporal-trend />
    <rect :x="data.tile[0]" :y="data.tile[1]" :width="data.tile[2]" :height="data.tile[3]"
      :rx="data.highlight ? 1.7 : 0" fill="none" :stroke="style.edge" :stroke-width="data.highlight ? 3.5 : 1.15" />
    <text v-if="data.count !== null" :x="data.tile[0]+data.tile[2]-2.2" :y="data.tile[1]+data.tile[3]-2.4"
      text-anchor="end" font-family="Arial, sans-serif" font-size="7.2"
      :fill="data.highlight ? style.edge : '#253527'" stroke="#eeeede" stroke-width=".58"
      paint-order="stroke" data-cluster-size>{{ data.count }}</text>
  </svg>
</template>
