<script setup lang="ts">
import { computed } from 'vue';
import { featureGeometry, type ForecastFeature } from './forecastFeature';

const props = defineProps<{ data: ForecastFeature }>();
const geometry = computed(() => featureGeometry(props.data));
</script>

<template>
  <svg :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="MultiRNNExplorer feature glyph">
    <rect v-bind="geometry.face" :fill="geometry.colors.background" data-channel="forecast-category" />
    <ellipse v-if="geometry.isDot" :cx="geometry.center[0]" :cy="geometry.center[1]"
      :rx="geometry.distance.width / 2" :ry="geometry.distance.height / 2"
      :fill="geometry.colors.distance" data-channel="forecast-distance" />
    <template v-else>
      <rect v-bind="geometry.distance" :fill="geometry.colors.distance" data-channel="forecast-distance" />
      <rect v-bind="geometry.centerCutout" :fill="geometry.colors.background" />
    </template>
    <line v-if="geometry.showDirection" :x1="geometry.center[0]" :y1="geometry.center[1]"
      :x2="geometry.tip[0]" :y2="geometry.tip[1]" :stroke="geometry.colors.direction"
      :stroke-width="data.directionWidth" data-channel="forecast-bearing" />
  </svg>
</template>
