<script setup lang="ts">
import { computed } from 'vue';
import { cellMotifGeometry, type CellMotifData } from './cellMotif';
const props = defineProps<{ data: CellMotifData }>();
const geometry = computed(() => cellMotifGeometry(props.data));
</script>

<template>
  <svg :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="ImaCytE cell microenvironment">
    <rect width="100%" height="100%" :fill="data.background" />
    <circle v-if="data.backdropRadius > 0" :cx="data.center[0]" :cy="data.center[1]" :r="data.backdropRadius" :fill="data.holeColor" />
    <g v-for="sector in geometry.sectors" :key="sector.index">
      <path :data-motif-phenotype="sector.index" :d="sector.path" :fill="sector.color" />
      <path v-if="sector.cutout" :data-motif-variation="sector.index" :d="sector.cutout" :fill="data.holeColor" />
    </g>
    <circle data-motif-occurrence :cx="data.center[0]" :cy="data.center[1]" :r="geometry.centerRadius" :fill="data.centerColor" />
    <path v-if="data.significance" data-motif-significance
          :d="`M ${data.significance.corner[0]} ${data.significance.corner[1]} l 0 ${data.significance.size} l ${-data.significance.size} ${-data.significance.size} Z`"
          :fill="geometry.significanceColor" />
  </svg>
</template>
