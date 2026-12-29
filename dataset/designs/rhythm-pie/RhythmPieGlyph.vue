<script setup lang="ts">
import { computed } from 'vue';
import { rhythmSectors } from './rhythm-pie';

const props = defineProps<{ weights: readonly number[]; colors?: readonly string[]; background?: string }>();
const sectors = computed(() => rhythmSectors(props.weights, props.colors));
</script>

<template>
  <svg viewBox="0 0 100 100" role="img" aria-label="Rhythmic duration distribution glyph">
    <rect width="100" height="100" :fill="background || 'white'" />
    <template v-for="sector in sectors" :key="sector.color">
      <circle v-if="sector.full" cx="50" cy="50" r="47" :fill="sector.color"
        :data-proportion="sector.proportion" data-channel="rhythm-sector" />
      <path v-else :d="sector.path" :fill="sector.color"
        :data-proportion="sector.proportion" data-channel="rhythm-sector" />
    </template>
  </svg>
</template>
