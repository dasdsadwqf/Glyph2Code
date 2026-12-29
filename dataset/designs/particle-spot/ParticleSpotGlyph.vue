<script setup lang="ts">
import { computed, useId } from 'vue';

const props = defineProps<{
  sigma: number;
  color: string;
  extent: number;
}>();
const paintId = useId();
const radius = computed(() => Number.isFinite(props.sigma) ? 3*Math.max(0, props.sigma) : 0);
const offsets = Array.from({ length: 17 }, (_, i) => i/16);
</script>

<template>
  <svg :viewBox="`${-extent/2} ${-extent/2} ${extent} ${extent}`" role="img" aria-label="Gaussian dot glyph for nanoparticles">
    <defs>
      <radialGradient :id="paintId">
        <stop v-for="offset in offsets" :key="offset" :offset="offset" :stop-color="color"
          :stop-opacity="Math.exp(-4.5 * offset**2)" />
      </radialGradient>
    </defs>
    <rect :x="-extent/2" :y="-extent/2" :width="extent" :height="extent" fill="#000" />
    <circle cx="0" cy="0" :r="radius" :fill="`url(#${paintId})`" data-channel="spot-sigma" />
  </svg>
</template>
