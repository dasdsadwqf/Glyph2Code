<script setup lang="ts">
import { computed } from 'vue';
import { annularPath } from '../_shared/smartadp';

const props = defineProps<{ bugFraction: number; timeFraction: number }>();
const clamp = (n: number) => Number.isFinite(n) ? Math.max(0, Math.min(1, n)) : 0;
const buggy = computed(() => clamp(props.bugFraction));
const duration = computed(() => clamp(props.timeFraction));
const bugPath = computed(() => annularPath(50, 50, 40, 0, -90, -90 + 360*buggy.value));
const ringPath = computed(() => annularPath(50, 50, 50, 40, -90, -90 + 360*duration.value));
</script>

<template>
  <svg viewBox="-2 -2 104 104" role="img" aria-label="Solution tree status and elapsed time glyph">
    <circle cx="50" cy="50" r="50" :fill="duration === 1 ? '#1d90ff' : '#ccc'"
      :data-fraction="duration" data-agent-duration />
    <path v-if="duration > 0 && duration < 1" :d="ringPath" fill="#1d90ff" />
    <circle cx="50" cy="50" r="40" :fill="buggy === 1 ? '#ff6348' : '#33cd32'"
      :data-fraction="buggy" data-agent-bugs />
    <path v-if="buggy > 0 && buggy < 1" :d="bugPath" fill="#ff6348" />
    <circle cx="50" cy="50" r="10" fill="white" />
  </svg>
</template>
