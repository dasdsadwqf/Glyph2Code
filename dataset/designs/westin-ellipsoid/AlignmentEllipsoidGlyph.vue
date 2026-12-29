<script setup lang="ts">
import { computed, useId } from 'vue';

const props = defineProps<{ linear: number; planar: number }>();
const gradient = useId();
const eigen = computed(() => {
  const linear = Math.max(0, Math.min(1, props.linear));
  const planar = Math.max(0, Math.min(1-linear, props.planar));
  const minor = (1-linear-planar)/3;
  const middle = minor + planar/2;
  return { major: middle+linear, middle, minor };
});
const edge = computed(() => 255 - Math.round(145 * eigen.value.minor / (eigen.value.major || 1)));
</script>

<template>
  <svg viewBox="-50 -50 100 100" role="img" aria-label="Westin tensor ellipsoid glyph">
    <defs>
      <radialGradient :id="gradient" cx="38%" cy="31%" r="74%">
        <stop offset="0.38" stop-color="#ff0800" />
        <stop offset="1" :stop-color="`rgb(${edge},0,0)`" />
      </radialGradient>
    </defs>
    <ellipse :fill="`url(#${gradient})`" :rx="45*eigen.middle" :ry="45*eigen.major"
      :data-minor-axis="eigen.minor" data-alignment-ellipsoid />
  </svg>
</template>
