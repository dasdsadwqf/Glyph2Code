<script setup lang="ts">
import { computed } from 'vue';
import { classProbabilityGeometry, type ClassProbabilityData } from './class-probability';

const props = defineProps<{ data: ClassProbabilityData }>();
const result = computed(() => {
  try { return { geometry: classProbabilityGeometry(props.data), error: '' }; }
  catch (error) { return { geometry: null, error: error instanceof Error ? error.message : String(error) }; }
});
const accessibility = computed(() => {
  const geometry = result.value.geometry;
  if (!geometry) return 'Class probability mark';
  const label = geometry.predictedClass === 'positive' ? 'Positive class' : 'Negative class';
  if (geometry.state === 'published-display') return `${label}, Observed line length, original probability unknown`;
  if (geometry.probability === null) return `${label}, Unknown class probability`;
  return `${label}, Class probability ${geometry.probability}`;
});
</script>

<template>
  <svg v-if="result.geometry" role="img" :aria-label="accessibility" :viewBox="result.geometry.viewBox.join(' ')"
       data-class-probability :data-input-kind="data.inputKind" :data-predicted-class="result.geometry.predictedClass"
       :data-probability-state="result.geometry.state">
    <title>{{ accessibility }}</title>
    <line v-if="result.geometry.span !== null && result.geometry.span > 0"
          :x1="result.geometry.center[0]" :x2="result.geometry.center[0]"
          :y1="result.geometry.center[1]-result.geometry.span/2"
          :y2="result.geometry.center[1]+result.geometry.span/2"
          :stroke="result.geometry.lineColor" :stroke-width="result.geometry.lineWidth" stroke-linecap="butt"
          data-class-probability-span />
    <circle :cx="result.geometry.center[0]" :cy="result.geometry.center[1]" :r="result.geometry.radius"
            :fill="result.geometry.dotColor" data-class-probability-dot />
    <circle v-if="result.geometry.state === 'probability-unknown'"
            :cx="result.geometry.center[0]" :cy="result.geometry.center[1]" :r="result.geometry.radius+1.5"
            fill="none" :stroke="result.geometry.lineColor" stroke-width=".8" stroke-dasharray="2 1"
            data-class-probability-unknown />
  </svg>
  <p v-else role="status">{{ result.error }}</p>
</template>
