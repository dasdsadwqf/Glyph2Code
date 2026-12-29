<script setup lang="ts">
import { computed } from 'vue';
import { capabilityDots, type CapabilityRatingData } from '../_shared/gazeGlyphs';

const props = defineProps<{ data: CapabilityRatingData }>();
const dots = computed(() => capabilityDots(props.data));
</script>

<template>
  <svg :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="Three dots for method support">
    <title>{{ data.method }} · {{ data.aspect }}</title>
    <rect width="100%" height="100%" :fill="data.background" />
    <circle v-for="(dot, i) in dots" :key="i" :data-rating-dot="i" :cx="dot.x" :cy="dot.y" :r="data.radius"
            :fill="dot.filled ? '#000000' : data.background" stroke="#000000" :stroke-width="data.radius * .087" />
  </svg>
</template>
