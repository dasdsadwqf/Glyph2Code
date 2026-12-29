<script setup lang="ts">
import { computed } from 'vue';
import { qvisGeometry, type QvisFlower } from './qvis-flower';

const props = defineProps<{ data: QvisFlower }>();
const geometry = computed(() => qvisGeometry(props.data));
</script>

<template>
  <svg :viewBox="`0 0 ${data.frame[0]} ${data.frame[1]}`" role="img"
    aria-label="QVis cluster query petal glyph">
    <rect width="100%" height="100%" fill="#fff" />
    <g v-for="({ x, y, centerRadius, petals, spokes }, cluster) in geometry" :key="cluster" :data-qvis-cluster="cluster">
      <line v-for="(spoke, lane) in spokes" :key="lane" :x1="x" :y1="y" :x2="spoke.x" :y2="spoke.y"
        stroke="#888" :stroke-width="data.guideWidth ?? 1" data-qvis-guide />
      <path v-for="{ lane, angle, path, color } in petals" :key="lane" :d="path"
        :transform="`translate(${x} ${y}) rotate(${angle})`" :fill="color" :data-qvis-petal="lane" />
      <circle :cx="x" :cy="y" :r="centerRadius" fill="#141414" data-qvis-center />
    </g>
  </svg>
</template>
