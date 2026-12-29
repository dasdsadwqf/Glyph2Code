<script setup lang="ts">
import { computed } from 'vue';
import { proteinBlocks, type ProteinAutoglyphData } from './proteinAutoglyph';
const props=defineProps<{data:ProteinAutoglyphData}>();
const blocks=computed(()=>proteinBlocks(props.data));
</script>
<template>
  <svg :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="Nine-variable food intake glyph">
    <rect :width="data.frame[0]" :height="data.frame[1]" fill="white" />
    <rect v-for="(block,i) in blocks" :key="i" :x="block.x" :y="block.y" :width="block.width" :height="block.height"
      :fill="block.fill" stroke="#000" :stroke-width="data.strokeWidth" :data-food-index="i"><title>{{ block.label }} · {{ data.levels[i] }}</title></rect>
  </svg>
</template>
