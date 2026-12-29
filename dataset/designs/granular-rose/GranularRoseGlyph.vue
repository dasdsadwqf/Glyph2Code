<script setup lang="ts">
import { computed } from 'vue';
import { polar } from '../_shared/smartadp';

const props = defineProps<{ radii: readonly number[] }>();
const halfCircleBins = 72;
const step = 180 / halfCircleBins;
const petals = computed(() => {
  const shapes: string[] = [];
  for (let index = 0; index < halfCircleBins; index++) {
    const radius = props.radii[index];
    if (!Number.isFinite(radius) || radius <= 0) continue;
    for (const offset of [0, 180]) {
      const bearing = index * step + offset;
      const start = polar(0, 0, radius, bearing - step / 2);
      const end = polar(0, 0, radius, bearing + step / 2);
      shapes.push(`M0,0 L${start.x},${start.y} A${radius},${radius} 0 0 1 ${end.x},${end.y} Z`);
    }
  }
  return shapes.join(' ');
});
const extent = computed(() => Math.max(28, ...props.radii.filter(Number.isFinite)));
</script>

<template>
  <svg :viewBox="`-${extent} -${extent} ${2 * extent} ${2 * extent}`" role="img" aria-label="Particle contact force rose glyph">
    <path :d="petals" fill="#111" data-granular-rose="petals" />
  </svg>
</template>
