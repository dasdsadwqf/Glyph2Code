<script setup lang="ts">
import { computed } from 'vue';
import { classificationMark, type MuscleClassification } from './muscle-classification';

const props = defineProps<{ data: MuscleClassification }>();
const mark = computed(() => classificationMark(props.data.label));
const centerX = computed(() => props.data.x + props.data.width / 2);
const centerY = computed(() => props.data.y + props.data.height / 2);
</script>

<template>
  <svg :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="Sample point category">
    <polygon v-if="mark.shape === 'polygon'" :fill="mark.fill"
      :points="`${centerX},${data.y} ${data.x + data.width},${data.y + data.height} ${data.x},${data.y + data.height}`" />
    <rect v-else-if="mark.shape === 'rect'" :x="data.x" :y="data.y" :width="data.width" :height="data.height" :fill="mark.fill" />
    <ellipse v-else :cx="centerX" :cy="centerY" :rx="data.width / 2" :ry="data.height / 2" :fill="mark.fill"
      stroke="#994834" :stroke-width="Math.min(data.width, data.height) * .098"
      pathLength="360" stroke-dasharray="35 10" stroke-dashoffset="-5" />
  </svg>
</template>
