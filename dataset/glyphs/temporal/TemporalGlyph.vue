<script setup lang="ts">
import { computed } from 'vue';
import { polar } from '../_shared/smartadp';
import { projectTemporal, temporalColor } from '../_shared/temporal';
import type { TemporalDesign, TemporalSample } from '../_shared/temporal';

const props = withDefaults(defineProps<{
  design: TemporalDesign;
  samples: readonly TemporalSample[];
  min?: number;
  max?: number;
  highlighted?: boolean;
}>(), { min: 0, max: 1 });
const data = computed(() => projectTemporal(props.samples, props.min, props.max));
const star = computed(() => data.value.map(p => polar(50, 50, p.value * 44, p.angle)));
</script>

<template>
  <svg viewBox="0 0 100 100" role="img" :aria-label="`时序 glyph ${design}`">
    <rect x="1" y="1" width="98" height="98" fill="white" :stroke="highlighted ? '#ed3237' : '#c8c8c8'" />
    <template v-if="design === 'dot'">
      <circle v-for="(p, index) in data" :key="index" :cx="p.x" :cy="p.y" r="1.1" fill="#333" data-channel="sample" />
    </template>
    <polyline v-else-if="design === 'line'" :points="data.map(p => `${p.x},${p.y}`).join(' ')"
      fill="none" stroke="#333" stroke-width="1.3" data-channel="line" />
    <template v-else-if="design === 'bar' || design === 'stripe'">
      <rect v-for="(p, i) in data" :key="i" :x="p.left" :width="p.width"
        :y="design === 'bar' ? p.y : 4" :height="design === 'bar' ? 96 - p.y : 92"
        :fill="design === 'bar' ? '#1c1c1c' : temporalColor(p.value)" data-channel="bar" />
    </template>
    <template v-else-if="design === 'star'">
      <line v-for="(point, i) in star" :key="i" x1="50" y1="50" :x2="point.x" :y2="point.y" stroke="#555" />
      <polygon :points="star.map(p => `${p.x},${p.y}`).join(' ')" fill="none" stroke="#222" data-channel="star" />
    </template>
    <path v-for="(p, i) in design === 'clock' ? data : []" :key="i" :d="p.wedge"
      :fill="temporalColor(p.value)" stroke="#fff3c6" stroke-width=".45" data-channel="wedge" />
  </svg>
</template>
