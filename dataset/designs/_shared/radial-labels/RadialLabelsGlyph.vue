<script setup lang="ts">
import { computed } from 'vue';
import { polar } from '../smartadp';

const props = defineProps<{
  values: readonly number[];
  colors: readonly (string | null)[];
  mode: 'binary' | 'partial' | 'segment';
}>();
const axes = computed(() => props.values.map((value, i) => {
  const degrees = 360 / props.values.length;
  const angle = -90 + i * degrees;
  const amount = Number.isFinite(value) ? Math.max(0, Math.min(1, value)) : 0;
  const fill = props.mode === 'binary' ? Number(amount >= .5)
    : props.mode === 'segment' ? Math.round(amount * 5) / 5 : amount;
  return {
    angle, fill, color: props.colors[i] || '#777777',
    path: `50,50 ${point(angle, 46 * fill)} ${point(angle + degrees, 46 * fill)}`,
  };
}));

function point(angle: number, radius: number) {
  const { x, y } = polar(50, 50, radius, angle);
  return `${x},${y}`;
}
</script>

<template>
  <svg viewBox="0 0 100 100" role="img" aria-label="Multilabel probability glyph">
    <polygon v-for="(axis, index) in axes" :key="'fill'+index" :points="axis.path" :fill="axis.color"
      data-channel="label-sector" />
    <polygon v-for="level in mode === 'segment' ? [1, 2, 3, 4] : []" :key="level"
      :points="axes.map(axis => point(axis.angle, 46 * level / 5)).join(' ')"
      fill="none" stroke="#aaa" stroke-opacity=".8" stroke-width=".75" />
    <path v-for="(axis, index) in axes" :key="'axis'+index" :d="`M50,50 L${point(axis.angle,46)}`"
      fill="none" stroke="#222" stroke-width="1" />
    <polygon :points="axes.map(axis => point(axis.angle,46)).join(' ')" fill="none" stroke="#222" stroke-width="1" />
  </svg>
</template>
