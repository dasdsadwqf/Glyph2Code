<script setup lang="ts">
import { computed } from 'vue';
import { consistencyLayers, type MergeConsistencyData } from './merge-consistency';

const props = defineProps<{ values: MergeConsistencyData }>();
const layers = computed(() => consistencyLayers(props.values));
const viewBox = computed(() => {
  const frame = Math.max(.01, props.values.frame, ...layers.value.map(layer => 1.025*layer.radius));
  return `${-frame} ${-frame} ${2*frame} ${2*frame}`;
});
</script>

<template>
  <svg class="semantic-glyph" :viewBox="viewBox" role="img" aria-label="Merge tree node consistency">
    <circle v-for="(circle, index) in layers" :key="index" :r="circle.radius" :fill="circle.color"
      :fill-opacity="circle.opacity" stroke="#333" :stroke-width="circle.outline" data-merge-ring />
  </svg>
</template>
