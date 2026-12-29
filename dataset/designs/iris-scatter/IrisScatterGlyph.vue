<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ count: number; highlighted: boolean }>();
const validCount = computed(() => Number.isFinite(props.count) ? Math.max(0, Math.round(props.count)) : 0);
const side = computed(() => validCount.value ? 4 + 3*validCount.value : 0);
const extent = computed(() => Math.max(20, side.value + 4));
</script>

<template>
  <svg :viewBox="`-${extent / 2} -${extent / 2} ${extent} ${extent}`" role="img" aria-label="Iris scatterplot glyph">
    <rect v-if="side" :x="-side / 2" :y="-side / 2" :width="side" :height="side"
      :fill="highlighted ? '#ff0000' : '#b2b2b2'" :data-count="validCount" data-iris-point />
  </svg>
</template>
