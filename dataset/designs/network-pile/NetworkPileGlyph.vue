<script setup lang="ts">
import { computed } from 'vue';
import { pileColors, pileLayerCenters, type NetworkPileData } from './network-pile';

const props = defineProps<{ data: NetworkPileData }>();
const layers = computed(() => pileLayerCenters(props.data.count, props.data.center[1], props.data.spacing));
const top = computed(() => layers.value[layers.value.length - 1]);
const viewBox = computed(() => {
  const [width, height] = props.data.frame;
  const y = Math.min(0, top.value - props.data.radii[1] - props.data.strokeWidth);
  return `0 ${y} ${width} ${height - y}`;
});
</script>

<template>
  <svg :viewBox="viewBox" role="img" aria-label="Repeated operation node in a neural network">
    <ellipse v-for="(y,i) in layers" :key="i" :cx="data.center[0]" :cy="y"
      :rx="data.radii[0]" :ry="data.radii[1]" :fill="pileColors[data.category]"
      :stroke="data.category === 'neutral' ? '#717275' : '#6d6e70'" :stroke-width="data.strokeWidth" />
    <text v-if="layers.length > 1" :x="data.center[0] + data.labelOffset[0]"
      :y="top + data.labelOffset[1]" :font-size="data.fontSize" font-family="Times New Roman, serif"
      text-anchor="middle" fill="#010101">{{ layers.length }}</text>
  </svg>
</template>
