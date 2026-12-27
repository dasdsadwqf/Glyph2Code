<script setup lang="ts">
// Intentionally incomplete SmartAdP C submission for a scoring smoke test.
import { computed } from 'vue'
const props = defineProps<{
  record: { speed: number; relativeCost: number; weekdayReach: number; weekendReach: number }
  options: Record<string, never>
}>()
const direction = computed(() => -210 + props.record.speed * 241)
</script>
<template>
  <svg viewBox="0 0 260 264">
    <g transform="translate(132.39 167.138)">
      <circle :r="46.85 * record.relativeCost" fill="#f47c34"/>
      <path :transform="'rotate(' + direction + ')'" d="M0 -4L86 0L0 4Z" fill="#303030"/>
    </g>
  </svg>
</template>
