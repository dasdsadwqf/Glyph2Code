<script lang="ts">
export type MembershipSlice = { weight: number; color: string };
</script>

<script setup lang="ts">
import { computed } from 'vue';
import { annularPath } from '../_shared/smartadp';

const props = defineProps<{
  slices: readonly MembershipSlice[];
  fillRadius: number;
  outline?: boolean;
  separators?: boolean;
  lineWidth?: number;
}>();
const radius = computed(() => 48 * Math.max(0, Math.min(1, Number(props.fillRadius) || 0)));
const strokeWidth = computed(() => props.lineWidth !== undefined && Number.isFinite(props.lineWidth)
  ? Math.max(0,props.lineWidth) : props.separators ? 4 : 1.8);
const sectors = computed(() => {
  const slices = props.slices.filter(({ weight, color }) =>
    Number.isFinite(weight) && weight > 0 && /^#[0-9a-f]{6}$/i.test(color));
  const total = slices.reduce((sum, slice) => sum + slice.weight, 0);
  let start = -90;
  return slices.map(({ weight, color }) => {
    const sweep = 360 * weight / total;
    const end = start + sweep;
    const shape = { color, weight, full: slices.length === 1,
      path: annularPath(50, 50, radius.value, 0, start, end) };
    start = end;
    return shape;
  });
});
</script>

<template>
  <svg viewBox="0 0 100 100" role="img" aria-label="Connected component probability pie glyph">
    <template v-if="radius > 0">
      <template v-for="(slice, index) in sectors" :key="index">
        <circle v-if="slice.full" cx="50" cy="50" :r="radius" :fill="slice.color"
          :data-weight="slice.weight" data-component-pie="slice" />
        <path v-else :d="slice.path" :fill="slice.color" :stroke="separators ? '#111' : slice.color"
          :stroke-width="separators ? strokeWidth : .25" :data-weight="slice.weight" data-component-pie="slice" />
      </template>
    </template>
    <circle v-if="outline" cx="50" cy="50" r="48" fill="none" stroke="#111" :stroke-width="strokeWidth" />
  </svg>
</template>
