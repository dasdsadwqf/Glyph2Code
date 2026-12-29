<script setup lang="ts">
import { computed } from 'vue';
import { matrixwaveParts, type MatrixwaveData } from './matrixwave';

const props = defineProps<{ data: MatrixwaveData }>();
const marks = computed(() => matrixwaveParts(props.data));
const viewBox = computed(() => {
  const p = props.data.strokeWidth / 2;
  const left = Math.min(0, ...marks.value.map(mark => mark.x - p));
  const top = Math.min(0, ...marks.value.map(mark => mark.y - p));
  const right = Math.max(props.data.frame[0], ...marks.value.map(mark => mark.x + mark.width + p));
  const bottom = Math.max(props.data.frame[1], ...marks.value.map(mark => mark.y + mark.height + p));
  return `${left} ${top} ${right-left} ${bottom-top}`;
});
</script>

<template>
  <svg :viewBox="viewBox" role="img" aria-label="MatrixWave flow comparison">
    <template v-for="(mark,i) in marks" :key="i">
      <polygon v-if="mark.points" :points="mark.points" :fill="mark.fill" :stroke="mark.stroke" :stroke-width="data.strokeWidth" />
      <rect v-else :x="mark.x" :y="mark.y" :width="mark.width" :height="mark.height" :fill="mark.fill"
        :stroke="mark.stroke" :stroke-width="data.strokeWidth" />
    </template>
  </svg>
</template>
