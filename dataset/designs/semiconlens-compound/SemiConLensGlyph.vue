<script setup lang="ts">
import { computed } from 'vue';
import { annularPath } from '../_shared/smartadp';
import { radialBarLayout, type SemiConLensData } from '../_shared/semiconlens';

const props = defineProps<{ data: SemiConLensData }>();
const layout = computed(() => radialBarLayout(props.data.baseRadius, props.data.properties, props.data.rotation));

function closedCircle(radius: number) {
  if (!radius) return '';
  return `M ${radius} 0 A ${radius} ${radius} 0 0 1 ${-radius} 0 A ${radius} ${radius} 0 0 1 ${radius} 0 Z`;
}

function compoundArc(outer: number, inner: number, start: number, end: number) {
  // A single SVG arc with coincident endpoints cannot draw the one-sector case.
  return end - start >= 360 - 1e-9
    ? [closedCircle(outer), closedCircle(inner)].join(' ')
    : annularPath(0, 0, outer, inner, start, end);
}
</script>

<template>
  <svg role="img" aria-label="SemiConLens compound properties" :viewBox="`0 0 ${data.frame.join(' ')}`">
    <g :transform="`translate(${data.center.join(' ')})`" stroke="#fff"
      :stroke-width="data.strokeWidth" stroke-linejoin="round">
      <template v-for="(sector, index) in layout" :key="index">
        <path v-for="(bar, rank) in sector.bars" :key="rank"
          :d="compoundArc(bar.outer, bar.inner, bar.start, bar.end)"
          :fill="data.barColor" fill-rule="evenodd" data-semicon-influence />
      </template>
      <template v-for="(sector, index) in layout" :key="index">
        <path v-if="sector.radius > 0" :d="compoundArc(sector.radius, 0, sector.start, sector.end)"
          :fill="data.clusterColor" data-semicon-property />
      </template>
    </g>
  </svg>
</template>
