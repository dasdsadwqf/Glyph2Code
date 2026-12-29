<script setup lang="ts">
import { computed } from 'vue';
import { textureLines, texturePoints, type TextureData } from '../texture-table';

const props=defineProps<{ data: TextureData; variation: number }>();
const points=computed(() => props.data.mode==='points' ? texturePoints(props.data,props.variation) : []);
const lines=computed(() => props.data.mode==='lines' ? textureLines(props.data,props.variation) : []);
</script>

<template>
  <svg :viewBox="`0 0 ${data.frame.join(' ')}`" overflow="hidden" role="img" aria-label="Black and white texture glyph">
    <rect :width="data.frame[0]" :height="data.frame[1]" :fill="data.background" />
    <template v-if="data.mode==='points'">
      <circle v-for="([x,y],i) in points" :key="i" :cx="x" :cy="y" :r="Math.max(0,data.radius)"
        :fill="data.stroke ? 'none' : data.color" :stroke="data.stroke ? data.color : undefined"
        :stroke-width="data.stroke" data-channel="dot" />
    </template>
    <template v-else>
      <polyline v-for="(line,i) in lines" :key="i" :points="line.points" fill="none"
        :stroke="line.color" :stroke-width="Math.max(0,line.width)" :stroke-opacity="line.opacity" data-channel="stripe" />
    </template>
  </svg>
</template>
