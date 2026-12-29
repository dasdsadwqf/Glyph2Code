<script setup lang="ts">
import { computed } from 'vue';
import { stressStreamlinePaths, stressStreamlineRibbons, stressStreamlineViewport, type StressStreamlineExample } from './stressStreamline';

const props = defineProps<{ data: StressStreamlineExample; fitViewport?: boolean }>();
const models = computed(() => stressStreamlineRibbons(props.data).map(ribbon => ({
  ribbon, geometry: stressStreamlinePaths(ribbon),
})));
const viewport = computed(() => props.fitViewport ? stressStreamlineViewport(props.data.frame, models.value)
  : [0, 0, ...props.data.frame] as const);
</script>

<template>
  <svg :viewBox="viewport.join(' ')" role="img" aria-label="Dual principal stress streamline bands">
    <rect :x="viewport[0] || undefined" :y="viewport[1] || undefined"
      :width="fitViewport ? viewport[2] : '100%'" :height="fitViewport ? viewport[3] : '100%'" fill="white" />
    <g v-for="({ ribbon, geometry }, index) in models" :key="index" :data-stress-ribbon="index"
       :stroke-width="ribbon.strokeWidth ?? 2.5" stroke-linejoin="round">
      <path data-stress-band="outer" :d="geometry.outer" :fill="ribbon.colors[0]" :stroke="ribbon.borders[0]" />
      <path data-stress-band="inner" :d="geometry.inner" :fill="ribbon.colors[1]" :stroke="ribbon.borders[1]" />
    </g>
  </svg>
</template>
