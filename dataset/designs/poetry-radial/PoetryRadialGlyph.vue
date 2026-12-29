<script setup lang="ts">
import { computed } from 'vue';
import { poetryNodes, poetryPoint, type PoetryRadial } from '../_shared/poetry-radial';

const props = defineProps<{ data: PoetryRadial }>();
const nodes = computed(() => poetryNodes(props.data));
const spokes = computed(() => Array.from({ length: 12 },
  (_, slot) => poetryPoint(props.data, slot, props.data.step * 3)));
</script>

<template>
  <svg class="poetry-radial" :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="Radial vowel sequence">
    <rect width="100%" height="100%" fill="white" />
    <g fill="none" stroke="#c7c7c7" stroke-width=".65">
      <circle v-for="ring in 3" :key="ring" :cx="data.center[0]" :cy="data.center[1]" :r="data.step*ring" />
      <line v-for="({x,y}, slot) in spokes" :key="slot" :x1="data.center[0]" :y1="data.center[1]" :x2="x" :y2="y" />
    </g>
    <polyline :points="nodes.map(({x,y}) => `${x},${y}`).join(' ')" fill="none" stroke="#424342" stroke-width=".85" />
    <g class="poetry-vowels">
      <template v-for="({x,y,rounded,fill}, slot) in nodes" :key="slot">
        <circle v-if="rounded" :cx="x" :cy="y" r="2.9" :fill="fill" />
        <rect v-else :x="x-2.5" :y="y-2.5" width="5" height="5" :fill="fill" stroke="#424342" stroke-width="1" />
      </template>
    </g>
  </svg>
</template>
