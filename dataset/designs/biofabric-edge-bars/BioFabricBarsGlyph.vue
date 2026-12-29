<script setup lang="ts">
import { computed } from 'vue';
import { barGeometry, type BioFabricBarData } from '../_shared/biofabric-bars';

const { data, autoExtent } = defineProps<{ data: BioFabricBarData; autoExtent?: boolean }>();
const bars = computed(() => data.bars.map(bar => ({ ...barGeometry(data.mode, bar), color: bar.color })));
const viewport = computed(() => {
  const [width, height] = data.frame;
  if (!autoExtent) return [0, 0, width, height];

  const padding = (data.mode === 'embedded' ? .7744 : 1.8583) / 2;
  let [left, top, right, bottom] = [0, 0, width, height];
  for (const bar of bars.value) {
    if (data.mode === 'embedded' && bar.width === 0) continue;
    left = Math.min(left, bar.x - padding);
    top = Math.min(top, bar.y - padding);
    right = Math.max(right, bar.x + bar.width + padding);
    bottom = Math.max(bottom, bar.y + bar.height + padding);
  }
  return [left, top, right - left, bottom - top];
});
</script>

<template>
  <svg class="biofabric-bars-glyph" :viewBox="viewport.join(' ')" role="img"
    :aria-label="`BioFabric Edges ${data.edge} ’s three attributes`">
    <template v-for="(bar, index) in bars" :key="index">
      <rect v-if="data.mode === 'embedded'" data-biofabric-bar :x="bar.x" :y="bar.y"
        :width="bar.width" :height="bar.height" rx="1.3886" :fill="bar.color" stroke="white" stroke-width=".7744" />
      <rect v-else-if="bar.height > 0" data-biofabric-bar :x="bar.x" :y="bar.y"
        :width="bar.width" :height="bar.height" :stroke="bar.color" fill="none"
        stroke-width="1.8583" stroke-linejoin="round" />
      <line v-else data-biofabric-bar :x1="bar.x" :x2="bar.x+bar.width" :y1="bar.y" :y2="bar.y"
        :stroke="bar.color" stroke-width="1.8583" stroke-linecap="round" />
    </template>
  </svg>
</template>
