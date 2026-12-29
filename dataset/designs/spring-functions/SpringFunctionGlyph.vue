<script lang="ts">
export type ThresholdFunction = 'a' | 'b';
export type WeightFunction = 'a' | 'b' | 'c' | 'd';
</script>

<script setup lang="ts">
defineProps<{ threshold: ThresholdFunction; weight: WeightFunction }>();
const colors: Record<WeightFunction, string> = { a: '#0000b3', b: '#00b300', c: '#b3b300', d: '#b30000' };
</script>

<template>
  <svg viewBox="0 0 22 22" role="img" aria-label="SpringLS parameter combination glyph">
    <polygon v-if="threshold === 'a'" points="11,5 19,17 3,17" :fill="colors[weight]"
      stroke="#fff" stroke-width=".65" data-spring-function />
    <rect v-else x="4.5" y="4.5" width="13" height="13" :fill="colors[weight]"
      stroke="#fff" stroke-width=".65" data-spring-function />
  </svg>
</template>
