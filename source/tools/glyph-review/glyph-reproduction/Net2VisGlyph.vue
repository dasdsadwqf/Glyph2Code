<script setup lang="ts">
import { computed, useId } from 'vue';
import { layerOutline, type Net2VisData } from './net2vis';

const { data, autoExtent } = defineProps<{ data: Net2VisData; autoExtent?: boolean }>();
const patternId = useId();
const outline = computed(() => layerOutline(data));
const points = computed(() => outline.value.map(point => point.join(',')).join(' '));
const tile = computed(() => .57518 * (data.pattern === 'checkerboard' ? 15 : data.pattern === 'dots' ? 8 : 6));
const viewBox = computed(() => {
  const edited = data.channels !== data.referenceChannels ||
    [...data.input, ...data.output].some(port => port.resolution !== port.referenceResolution);
  if (!edited && !autoExtent) return `0 0 ${data.frame.join(' ')}`;
  const radius = data.strokeWidth / 2;
  const xs = outline.value.map(([x]) => x);
  const ys = outline.value.map(([, y]) => y);
  const x = Math.min(0, Math.min(...xs) - radius);
  const y = Math.min(0, Math.min(...ys) - radius);
  const right = Math.max(data.frame[0], Math.max(...xs) + radius);
  const bottom = Math.max(data.frame[1], Math.max(...ys) + radius);
  return `${x} ${y} ${right - x} ${bottom - y}`;
});
</script>

<template>
  <svg class="net2vis-glyph" :viewBox="viewBox" role="img" :aria-label="data.kind">
    <defs v-if="data.pattern">
      <pattern :id="patternId" patternUnits="userSpaceOnUse" :width="tile" :height="tile"
        :x="data.patternOrigin?.[0] ?? 0" :y="data.patternOrigin?.[1] ?? 0">
        <rect :width="tile" :height="tile" fill="white" />
        <template v-if="data.pattern === 'checkerboard'">
          <rect :width="tile/2" :height="tile/2" />
          <rect :x="tile/2" :y="tile/2" :width="tile/2" :height="tile/2" />
        </template>
        <circle v-else-if="data.pattern === 'dots'" :cx="tile*3.75/8" :cy="tile*3.75/8" :r="tile*3.75/8" />
        <path v-else :d="`M0 0L${tile} ${tile} M${tile} 0L0 ${tile}`"
          stroke="black" :stroke-width=".375*.57518" />
      </pattern>
    </defs>
    <polygon :points="points" :fill="data.pattern ? `url(#${patternId})` : data.fill" :stroke="data.stroke"
      :stroke-width="data.strokeWidth" stroke-linejoin="round" />
  </svg>
</template>
