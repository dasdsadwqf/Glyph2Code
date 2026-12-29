<script lang="ts">
import states from './pheno-scale.json';
export type ObservationState = keyof typeof states;
</script>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ observation: ObservationState }>();
const color = computed(() => states[props.observation]);
const rgb = (channels: number[]) => `rgb(${channels.join(', ')})`;
</script>

<template>
  <svg viewBox="0 0 18 18" role="img" :aria-label="`Phenotypic observations · ${color.label}`">
    <circle cx="9" cy="9" r="6.9" :fill="rgb(color.fill)" :stroke="rgb(color.stroke)" stroke-width="1.75"
      data-observation-state />
  </svg>
</template>
