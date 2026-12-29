<script setup lang="ts">
import { computed } from 'vue';
import { percentileY, temperatureY, thermoBands, type ThermoData } from './havior-thermo';

const props = defineProps<{ data: ThermoData }>();
const bands = computed(() => thermoBands(props.data));
const temperatures = [0,10,20,30,40];
const percentiles = [0,20,40,60,80,100];
</script>

<template>
  <svg role="img" aria-label="Havior temperature percentile glyph" :viewBox="data.frame.join(' ')">
    <path d="M -5.8 40 V -1.65 A 5.8 5.8 0 0 1 5.8 -1.65 V 40
      C 8.1 42.35 8.35 45.15 8.35 47 A 8.35 8.35 0 1 1 -8.35 47 C -8.35 45.15 -8.1 42.35 -5.8 40 Z"
      fill="none" stroke="#6d6d70" stroke-width="1.55" />
    <path d="M -3.7 39.85 H 3.7 V 41.15 A 6.62 6.62 0 1 1 -3.7 41.15 Z" fill="#a6d8eb" />
    <path d="M -6.23 49.2 C -1.4 51.8 4.7 49.7 6.45 46.55 A 6.55 6.55 0 0 1 -6.23 49.2 Z" fill="#73a6bc" />
    <polygon v-for="(band,i) in bands" :key="i" :data-thermo-band="i" :fill="band.fill"
      :points="`-3.7,${band.leftBottom} -3.7,${band.leftTop} 3.7,${band.rightTop} 3.7,${band.rightBottom}`" />
    <line x1="-3.7" x2="3.7" :y1="temperatureY(data.observation.temperature)" :y2="percentileY(data.observation.percentile)"
      data-thermo-observation stroke="#412712" stroke-width=".35" stroke-dasharray=".65 .55" />
    <line v-if="data.hover" x1="-3.7" x2="3.7" :y1="temperatureY(data.hover.temperature)" :y2="percentileY(data.hover.percentile)"
      stroke="#272015" stroke-width=".4" />
    <g v-for="tick in temperatures" :key="tick">
      <line x1="-6.8" x2="-4.8" :y1="temperatureY(tick)" :y2="temperatureY(tick)" stroke="#5a5857" stroke-width=".4" />
      <text v-if="data.mode === 'axes'" x="-8.5" :y="temperatureY(tick)" text-anchor="end"
        dominant-baseline="central" font-size="4.25" font-family="Arial, sans-serif" fill="#555">{{ tick }}°C</text>
    </g>
    <g v-for="tick in percentiles" :key="tick">
      <line x1="4.8" x2="6.8" :y1="percentileY(tick)" :y2="percentileY(tick)" stroke="#5a5857" stroke-width=".4" />
      <text v-if="data.mode === 'axes'" x="8.65" :y="percentileY(tick)"
        dominant-baseline="central" font-size="4.25" font-family="Arial, sans-serif" fill="#555">{{ tick }}th</text>
    </g>
  </svg>
</template>
