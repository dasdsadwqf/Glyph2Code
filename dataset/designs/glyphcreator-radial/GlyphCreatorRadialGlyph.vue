<script setup lang="ts">
import { computed } from 'vue';
import { radialLayerSectors, radialGuides, type GlyphCreatorRadialData } from '../_shared/glyphCreatorRadial';

const props = defineProps<{ data: GlyphCreatorRadialData }>();
const layers = computed(() => props.data.layers.map(layer => radialLayerSectors(props.data.center, layer)));
const guides = computed(() => radialGuides(props.data));
</script>

<template>
  <svg :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="GlyphCreator circular composite">
    <rect width="100%" height="100%" fill="white" />
    <template v-for="(disc, i) in data.discs" :key="`under-${i}`">
      <circle v-if="disc.beforeLayers" :data-radial-disc="i"
              :cx="disc.center[0]" :cy="disc.center[1]" :r="disc.radius"
              :fill="disc.color" :stroke="disc.border" :stroke-width="disc.borderWidth" />
    </template>
    <g v-for="(layer, i) in layers" :key="i" :data-radial-layer="i">
      <path v-for="cell in layer" :key="cell.index" :data-radial-cell="cell.index"
            :d="cell.path" :fill="cell.color" :stroke="cell.color" stroke-width=".25" />
    </g>
    <path v-for="(guide, i) in guides" :key="i" :data-radial-guide="i" :d="guide.path" :fill="guide.color" />
    <template v-for="(disc, i) in data.discs" :key="`over-${i}`">
      <circle v-if="!disc.beforeLayers" :data-radial-disc="i"
              :cx="disc.center[0]" :cy="disc.center[1]" :r="disc.radius"
              :fill="disc.color" :stroke="disc.border" :stroke-width="disc.borderWidth" />
    </template>
  </svg>
</template>
