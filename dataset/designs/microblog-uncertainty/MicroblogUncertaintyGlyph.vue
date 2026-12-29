<script setup lang="ts">
import { computed } from 'vue';
import { microblogGeometry, type MicroblogUncertaintyData } from './microblogUncertainty';

const props = defineProps<{ data: MicroblogUncertaintyData; autoExtent?: boolean }>();
const geometry = computed(() => microblogGeometry(props.data));
const viewport = computed(() => {
  const [width, height] = props.data.frame;
  if (!props.autoExtent) return [0, 0, width, height];

  const [cx, cy] = props.data.center;
  const { radius, previousRadius, markers } = geometry.value;
  const ring = Math.max(radius, previousRadius === undefined ? 0 :
    previousRadius + Math.SQRT2 * (props.data.previousWidth ?? 1) / 2);
  let [left, top, right, bottom] = [Math.min(0, cx - ring), Math.min(0, cy - ring),
    Math.max(width, cx + ring), Math.max(height, cy + ring)];
  const model = props.data.uncertainty;
  if (model) {
    const stroke = Math.SQRT2 * Math.max(model.width, model.dotWidth) / 2;
    const outer = model.radius + stroke;
    left = Math.min(left, cx - outer);
    top = Math.min(top, cy - outer);
    right = Math.max(right, cx + outer);
    bottom = Math.max(bottom, cy + stroke);
  }
  for (const marker of markers) {
    const miter = marker.width * 2;
    for (const [x, y] of marker.vertices) {
      left = Math.min(left, x - miter);
      top = Math.min(top, y - miter);
      right = Math.max(right, x + miter);
      bottom = Math.max(bottom, y + miter);
    }
  }
  return [left, top, right - left, bottom - top];
});
</script>

<template>
  <svg :viewBox="viewport.join(' ')" role="img" aria-label="Microblog rank and uncertainty">
    <rect :x="viewport[0]" :y="viewport[1]" :width="viewport[2]" :height="viewport[3]" fill="white" />
    <circle data-microblog-node :cx="data.center[0]" :cy="data.center[1]" :r="geometry.radius" :fill="data.color" />
    <circle v-if="geometry.previousRadius !== undefined" data-microblog-previous :cx="data.center[0]" :cy="data.center[1]"
            :r="geometry.previousRadius" fill="none" stroke="#cc4c39" stroke-linecap="square" :stroke-width="data.previousWidth"
            :stroke-dasharray="data.previousDashes?.join(' ')" :stroke-dashoffset="data.previousOffset" />
    <template v-if="data.uncertainty">
      <path data-microblog-baseline :d="geometry.baseline" fill="none" stroke="#ff6048" stroke-linecap="square"
            :stroke-width="data.uncertainty.dotWidth" :stroke-dasharray="`0 ${data.uncertainty.dotPeriod}`"
            :stroke-dashoffset="data.uncertainty.dotOffset" />
      <path data-microblog-extremes :d="geometry.solid" fill="none" stroke="#ff6048" stroke-linecap="square" :stroke-width="data.uncertainty.width" />
      <polygon v-for="(marker, i) in geometry.markers" :key="i" :data-microblog-hinge="i"
               :points="marker.points" fill="#ff6048" stroke="#ff6048" :stroke-width="marker.width" />
    </template>
  </svg>
</template>
