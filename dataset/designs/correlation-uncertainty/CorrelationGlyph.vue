<script setup lang="ts">
import { computed } from 'vue';
import { sampledCorrelationPaths, type CorrelationRGB, type CorrelationSampling } from './correlation-sampling';

type CorrelationPresentation = {
  frame: readonly [number, number];
  center: readonly [number, number];
  extent: readonly [number, number];
  strokeWidth: number;
  stroke: string;
  sampling?: CorrelationSampling;
};

const props = defineProps<{
  correlation: number;
  uncertainty: readonly [number, number, number];
  presentation?: CorrelationPresentation;
}>();

const defaultPresentation: CorrelationPresentation = {
  frame: [100, 100], center: [50, 50], extent: [100, 100], strokeWidth: 3.6, stroke: '#232323',
};
const layout = computed(() => props.presentation ?? defaultPresentation);
const negative = [[255, 255, 255], [127, 188, 255], [0, 159, 255], [0, 41, 67]];
const positive = [[255, 255, 255], [255, 128, 169], [255, 0, 124], [70, 0, 35]];
const stops = [0, .30, .65, 1];
const color = computed<CorrelationRGB>(() => {
  const value = Number.isFinite(props.correlation) ? props.correlation : 0;
  const amount = Math.min(1, Math.abs(value));
  const palette = value < 0 ? negative : positive;
  const segment = stops.findIndex(stop => amount <= stop && stop > 0) - 1;
  const proportion = (amount-stops[segment]) / (stops[segment+1]-stops[segment]);
  const channel = (i: number) => Math.round(palette[segment][i]+(palette[segment+1][i]-palette[segment][i])*proportion);
  return [channel(0), channel(1), channel(2)];
});
const fill = computed(() => `rgb(${color.value.join(', ')})`);
const values = computed(() => {
  const bounded = props.uncertainty.map(v => Number.isFinite(v) ? Math.max(0, Math.min(1, v)) : 0);
  const minimum = bounded[0];
  const median = Math.max(minimum, bounded[1]);
  const maximum = Math.max(median, bounded[2]);
  return [minimum, median, maximum];
});
const sizes = computed(() => {
  const { center, extent } = layout.value;
  return values.value.map(v => {
    const width = (1-v)*extent[0];
    const height = (1-v)*extent[1];
    return { x:center[0]-width/2, y:center[1]-height/2, width, height };
  });
});
const sampled = computed(() => {
  const { sampling, frame, stroke } = layout.value;
  if (!sampling) return null;
  const colorAt = (start: number) => Number.parseInt(stroke.slice(start, start + 2), 16);
  return sampledCorrelationPaths(frame, sampling, values.value, color.value, [colorAt(1), colorAt(3), colorAt(5)]);
});
</script>

<template>
  <svg :viewBox="`0 0 ${layout.frame[0]} ${layout.frame[1]}`" role="img" aria-label="Correlation and uncertainty glyph">
    <rect :width="layout.frame[0]" :height="layout.frame[1]" fill="#808080" />
    <rect :x="sizes[1].x" :y="sizes[1].y" :width="sizes[1].width" :height="sizes[1].height"
      :fill="fill" :opacity="sampled ? 0 : undefined" data-channel="correlation-median-uncertainty" />
    <rect :x="sizes[0].x" :y="sizes[0].y" :width="sizes[0].width" :height="sizes[0].height"
      fill="none" :stroke="layout.stroke" :stroke-width="layout.strokeWidth" :opacity="sampled ? 0 : undefined" data-channel="minimum-uncertainty" />
    <rect :x="sizes[2].x" :y="sizes[2].y" :width="sizes[2].width" :height="sizes[2].height"
      fill="none" :stroke="layout.stroke" :stroke-width="layout.strokeWidth" :opacity="sampled ? 0 : undefined" data-channel="maximum-uncertainty" />
    <g v-if="sampled" data-correlation-sampled shape-rendering="crispEdges">
      <path v-for="entry in sampled" :key="entry.fill" :fill="entry.fill" :d="entry.path" />
    </g>
  </svg>
</template>
