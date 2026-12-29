<script setup lang="ts">
import { ref, shallowRef, watch } from 'vue';
import {
  weightedAdjacencyGeometry,
  type WeightedAdjacencyGeometry,
  type WeightedAdjacencyInput,
} from './weighted-adjacency';

const props = defineProps<{ data: WeightedAdjacencyInput }>();
const model = shallowRef<WeightedAdjacencyGeometry | null>(null);
const error = ref('');

function rgb(gray: number): string {
  return `rgb(${gray},${gray},${gray})`;
}

watch(() => props.data, data => {
  try {
    model.value = weightedAdjacencyGeometry(data);
    error.value = '';
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
}, { deep: true, immediate: true });
</script>

<template>
  <svg v-if="model" :viewBox="model.viewBox.join(' ')" xmlns="http://www.w3.org/2000/svg" role="img"
    aria-label="Weighted graph adjacency matrix comparison glyph" :data-input-kind="model.inputKind"
    :data-source-key="model.sourceKey" :data-dominant-graph="model.dominantGraph"
    :shape-rendering="model.inputKind === 'display-proxy' ? 'crispEdges' : undefined">
    <desc v-if="model.record && (model.record.graph1Weight === null || model.record.graph2Weight === null)">
      {{ model.record.graph1Weight === null ? 'Unknown Graph 1 edge weight.' : '' }}
      {{ model.record.graph2Weight === null ? 'Unknown Graph 2 edge weight.' : '' }}
    </desc>
    <rect x="0" y="0" :width="model.viewBox[2]" :height="model.viewBox[3]" :fill="rgb(model.backgroundGray)"
      data-weighted-adjacency-role="background" />
    <rect v-if="model.grid" :x="model.grid.bounds[0]" :y="model.grid.bounds[1]"
      :width="model.grid.bounds[2] - model.grid.bounds[0]" :height="model.grid.bounds[3] - model.grid.bounds[1]"
      :fill="rgb(model.grid.gray)" data-weighted-adjacency-role="grid-context" />
    <template v-for="mark in [model.outer, model.inner]" :key="mark?.graph">
      <rect v-if="mark" :x="mark.bounds[0]" :y="mark.bounds[1]" :width="mark.bounds[2] - mark.bounds[0]"
        :height="mark.bounds[3] - mark.bounds[1]" :fill="rgb(mark.gray)"
        :stroke="mark.weightState === 'unknown' ? '#5a5a5a' : undefined"
        :stroke-dasharray="mark.weightState === 'unknown' ? '2 1' : undefined"
        :data-weighted-adjacency-role="mark.graph === 1 ? 'inner' : 'outer'"
        :data-graph="mark.graph" :data-weight-state="mark.weightState" />
    </template>
  </svg>
  <p v-if="error" role="status" data-weighted-adjacency-error>{{ error }}</p>
</template>
