<script setup lang="ts">
import { computed, useId } from 'vue';
import { projectedSeedArrow, type StreamSeedData } from './streamSeed';

const props = defineProps<{ data: StreamSeedData }>();
const id = useId();
const shapes = computed(() => props.data.arrows.map(arrow => projectedSeedArrow(arrow)));
</script>

<template>
  <svg :viewBox="`0 0 ${data.reference[2]} ${data.reference[3]}`" role="img" aria-label="Projected stream surface seeding arrow">
    <defs>
      <template v-for="(arrow, i) in data.arrows" :key="i">
        <linearGradient :id="`${id}-shaft-${i}`" x1="0" x2="0" :y1="arrow.lightSide > 0 ? '0%' : '100%'"
          :y2="arrow.lightSide > 0 ? '100%' : '0%'">
          <stop offset="0%" stop-color="#b66d0b" />
          <stop offset="31%" stop-color="#f8a12a" />
          <stop offset="50%" stop-color="#ffca6d" />
          <stop offset="100%" stop-color="#dc8007" />
        </linearGradient>
        <linearGradient :id="`${id}-head-${i}`" x1="0" x2="0" :y1="arrow.lightSide > 0 ? '0%' : '100%'"
          :y2="arrow.lightSide > 0 ? '100%' : '0%'">
          <stop offset="0%" stop-color="#a45b07" />
          <stop offset="40%" stop-color="#ed9417" />
          <stop offset="69%" stop-color="#ffc15b" />
          <stop offset="100%" stop-color="#e69220" />
        </linearGradient>
      </template>
    </defs>
    <template v-for="(shape, i) in shapes" :key="i">
      <g v-if="shape.tip > 0"
        :transform="`translate(${data.arrows[i].origin.join(' ')}) rotate(${shape.angle})`" data-channel="seed-vector">
        <ellipse :rx="shape.shaftDepth" :ry="shape.shaftRadius" :fill="`url(#${id}-shaft-${i})`" />
        <rect :y="-shape.shaftRadius" :width="shape.base" :height="2 * shape.shaftRadius"
          :fill="`url(#${id}-shaft-${i})`" data-channel="seed-length" />
        <ellipse :cx="shape.base" :rx="shape.headDepth" :ry="shape.headRadius" fill="#b8710e" />
        <polygon :points="`${shape.base},${-shape.headRadius} ${shape.tip},0 ${shape.base},${shape.headRadius}`"
          :fill="`url(#${id}-head-${i})`" />
      </g>
    </template>
  </svg>
</template>
