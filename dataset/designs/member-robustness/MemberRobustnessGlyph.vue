<script setup lang="ts">
import { computed } from 'vue';
import { annularPath, polar } from '../_shared/smartadp';
import { projectRobustness, robustnessPalette, type RobustnessValues } from './member-robustness';

const props = defineProps<{ values: RobustnessValues }>();
const radius = 43;
const frame = computed(() => projectRobustness(props.values, radius));
const hasOuterRim = computed(() => props.values.layout === 'outer');

function wedge(outer: number, inner: number, start: number, end: number) {
  if (inner > 0) return annularPath(0, 0, outer, inner, end, start);
  const a = polar(0, 0, outer, start);
  const b = polar(0, 0, outer, end);
  const large = start - end > 180 ? 1 : 0;
  return `M 0 0 L ${a.x} ${a.y} A ${outer} ${outer} 0 ${large} 0 ${b.x} ${b.y} Z`;
}
</script>

<template>
  <svg viewBox="-51 -51 102 102" role="img" :aria-label="`Set member ${values.member} robustness plot`"
    xmlns="http://www.w3.org/2000/svg">
    <circle v-if="hasOuterRim" :r="radius" :fill="robustnessPalette[values.reference]" />
    <g v-if="values.layout === 'rings'">
      <circle v-for="band in [...frame.bands].reverse()" :key="band.cluster" :r="band.outer"
        :fill="robustnessPalette[band.cluster]" stroke="#171717" stroke-width="1.1" />
    </g>
    <g v-else>
      <g v-for="band in frame.bands" :key="band.cluster" :data-cluster="band.cluster">
        <circle v-if="band.full" :r="band.outer" :fill="robustnessPalette[band.cluster]" />
        <path v-else :d="wedge(band.outer, band.inner, band.start, band.end)"
          :fill="robustnessPalette[band.cluster]" stroke="#171717" stroke-width="1.4" />
        <line v-if="band.full" :x1="band.inner" :x2="band.outer" stroke="#171717" stroke-width="1.4" />
      </g>
    </g>
    <circle v-if="frame.core" :r="frame.core" :fill="robustnessPalette[values.reference]"
      stroke="#171717" stroke-width="1.3" />
    <circle :r="radius" fill="none" stroke="#171717" stroke-width="1.7" />
    <circle v-if="values.representative" :r="radius + 3.1" fill="none" stroke="#171717"
      stroke-width="2.8" stroke-dasharray="7 4" />
    <text :x="hasOuterRim ? -10 : 0" :y="hasOuterRim ? -8 : 0" text-anchor="middle"
      dominant-baseline="central" font-family="Arial, sans-serif" font-size="23">{{ values.member }}</text>
  </svg>
</template>
