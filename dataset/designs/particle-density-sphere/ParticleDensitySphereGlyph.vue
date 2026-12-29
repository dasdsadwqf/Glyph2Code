<script setup lang="ts">
import { computed, useId } from 'vue';
import { particleDensityGeometry, type ParticleDensityInput } from './particle-density-sphere';

const props = defineProps<{data:ParticleDensityInput}>();
const glyph = computed(()=>particleDensityGeometry(props.data));
const id = useId();
</script>

<template>
  <svg xmlns="http://www.w3.org/2000/svg" :viewBox="`0 0 ${glyph.style.frame.join(' ')}`"
    role="img" aria-label="Particle density sphere glyph" overflow="hidden" :data-input-kind="data.inputKind" :data-particle-density="glyph.density">
    <rect width="100%" height="100%" :fill="glyph.style.background" data-particle-density-role="frame-background" />
    <rect v-if="glyph.matte" :x="glyph.matte[0]" :y="glyph.matte[1]"
      :width="glyph.matte[2]" :height="glyph.matte[3]" fill="black" data-particle-density-role="source-matte" />
    <template v-if="glyph.sphere">
      <defs>
        <radialGradient :id="id+'-opacity'" cx="50%" cy="50%" r="50%">
          <stop v-for="stop in glyph.sphere.stops" :key="stop.offset" :offset="stop.offset"
            :stop-color="glyph.sphere.color" :stop-opacity="stop.opacity" />
        </radialGradient>
      </defs>
      <ellipse :cx="glyph.style.center[0]" :cy="glyph.style.center[1]" :rx="glyph.sphere.radii[0]" :ry="glyph.sphere.radii[1]"
        :fill="`url(#${id}-opacity)`" data-particle-density-role="particle" />
    </template>
  </svg>
</template>
