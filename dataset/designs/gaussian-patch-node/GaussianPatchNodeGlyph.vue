<script setup lang="ts">
import { computed, useId } from 'vue';
import { gaussianPatchNodeGeometry, type GaussianPatchNodeInput } from './gaussian-patch-node';

const props = defineProps<{ data: GaussianPatchNodeInput }>();
const haloId = 'gaussian-halo-' + useId();
const output = computed<{ result: ReturnType<typeof gaussianPatchNodeGeometry> | null; error: string }>(previous => {
  try {
    return { result: gaussianPatchNodeGeometry(props.data), error: '' };
  } catch (reason) {
    return { result: previous?.result ?? null, error: reason instanceof Error ? reason.message : String(reason) };
  }
});
const g = computed(() => output.value.result);

function guideOutline({ from, to, strokeWidth }: NonNullable<typeof g.value>['guideLines'][number]) {
  const dx = to[0] - from[0];
  const dy = to[1] - from[1];
  const length = Math.hypot(dx, dy);
  if (!length) return '';
  const vx = -dy * strokeWidth / (2 * length);
  const vy = dx * strokeWidth / (2 * length);
  return `${from[0]+vx},${from[1]+vy} ${to[0]+vx},${to[1]+vy} ${to[0]-vx},${to[1]-vy} ${from[0]-vx},${from[1]-vy}`;
}
</script>

<template>
  <svg v-if="g" xmlns="http://www.w3.org/2000/svg" :viewBox="'0 0 '+g.frame.join(' ')" overflow="hidden"
    role="img" aria-label="Critical patch node in a Gaussian random scalar field" :data-input-kind="g.inputKind"
    :data-patch-class="g.classification ?? 'unknown'" :data-patch-probability="g.probability ?? 'unknown'"
    :data-patch-sweep="g.sweep ?? 'unknown'">
    <defs>
      <radialGradient :id="haloId">
        <stop :offset="g.haloBlackThrough" stop-color="black" />
        <stop offset="1" stop-color="white" />
      </radialGradient>
    </defs>
    <rect width="100%" height="100%" fill="white" />
    <circle :cx="g.center[0]" :cy="g.center[1]" :r="g.haloRadius" :fill="'url(#'+haloId+')'" data-patch-layer="halo" />
    <circle :cx="g.center[0]" :cy="g.center[1]" :r="g.outerRadius" :fill="g.palette.base" data-patch-layer="base" />
    <circle v-if="g.fullProbability" :cx="g.center[0]" :cy="g.center[1]" :r="g.outerRadius"
      :fill="g.palette.probability" data-patch-layer="probability" />
    <path v-else-if="g.sector" :d="g.sector" :fill="g.palette.probability" data-patch-layer="probability" />
    <circle :cx="g.center[0]" :cy="g.center[1]" :r="g.coreRadius" :fill="g.palette.core" data-patch-layer="core" />
    <polygon v-for="(guide, index) in g.guideLines" :key="index" :points="guideOutline(guide)"
      fill="black" data-patch-guide />
  </svg>
  <p v-if="output.error" role="alert" data-patch-error>{{ output.error }}</p>
</template>
