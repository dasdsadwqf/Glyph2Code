<script setup lang="ts">
import { computed, useId } from 'vue';
import { stressAxis, stressMarkers, stressRings, type StressScatterData } from './stressScatter';

const props = defineProps<{ data: StressScatterData }>();
const id = useId();
const rings = computed(() => stressRings(props.data));
const axes = computed(() => props.data.bearings.map(angle => stressAxis(props.data, angle)));
const markers = computed(() => stressMarkers(props.data));
</script>

<template>
  <svg :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="Principal stress direction distribution">
    <defs>
      <radialGradient :id="`${id}-stress-gradient`">
        <stop offset="0%" :stop-color="data.gradient[0]" />
        <stop offset="100%" :stop-color="data.gradient[1]" />
      </radialGradient>
      <clipPath :id="`${id}-stress-extent`">
        <polygon :points="rings.at(-1)" />
      </clipPath>
    </defs>
    <rect width="100%" height="100%" fill="white" />
    <polygon :points="rings.at(-1)" :fill="`url(#${id}-stress-gradient)`" />
    <polygon v-for="(ring, i) in rings" :key="i" :points="ring" fill="none"
             :stroke="data.shape === 'ring' ? '#818583' : '#151922'" :stroke-width="1.25" />
    <polyline v-for="(axis, i) in axes" :key="i" :data-axis="i" :points="axis" fill="none" stroke-width="1.9"
              :stroke="data.shape === 'ring' ? ['#a79d49', '#819cc5'][i] : ['#18171b', '#eeeeea'][i]" />
    <g :clip-path="`url(#${id}-stress-extent)`">
      <circle v-for="({ position, radius, color }, i) in markers" :key="i" :data-marker="i"
              :cx="position[0]" :cy="position[1]" :r="radius"
              :fill="data.shape === 'ring' ? '#f9fafa' : color" :fill-opacity="data.shape === 'ring' ? .72 : .9"
              :stroke="data.shape === 'ring' ? color : undefined" :stroke-width="1.5" />
    </g>
  </svg>
</template>
