<script setup lang="ts">
import { computed } from 'vue';
import { segmentGeometry, type LinearSegmentData } from './linearSegment';
const props = defineProps<{ data: LinearSegmentData }>();
const geometry = computed(() => segmentGeometry(props.data));
</script>

<template>
  <svg :viewBox="geometry.frame.join(' ')" role="img" aria-label="Local linear classification segment glyph" xmlns="http://www.w3.org/2000/svg">
    <g :stroke="data.border" :stroke-width="data.borderWidth" stroke-linejoin="round">
      <path v-for="sector in geometry.sectors" :key="sector.index" :d="sector.path" :fill="sector.color" />
      <circle :cx="data.center[0]" :cy="data.center[1]" :r="geometry.seedRadius" :fill="geometry.seedColor" />
    </g>
    <g :transform="`translate(${data.center.join(' ')})`" :fill="data.border" :stroke="data.border">
      <path :d="geometry.accuracyPath" fill="none" :stroke-width="data.accuracyWidth" stroke-linecap="round" />
      <circle :cy="-geometry.accuracyRadius" :r="data.startDot" stroke="none" />
    </g>
  </svg>
</template>
