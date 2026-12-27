<script setup lang="ts">
import { computed } from 'vue';
import { degreeMark, degreePolygon, type DegreeMark } from './degree-glyph';

const props = defineProps<{ data: DegreeMark }>();
const mark = computed(() => degreeMark(props.data.field));
</script>

<template>
  <svg class="degree-glyph" :viewBox="`0 0 ${data.frame.join(' ')}`"
    role="img" :aria-label="`${data.participant} ${data.level}`">
    <rect width="100%" height="100%" :fill="data.inProgress ? '#e6e7e8' : '#fff'" />
    <g :transform="`translate(${data.center.join(' ')}) scale(${data.width})`"
      :fill="mark.color" :stroke="data.inProgress ? '#fff' : 'none'" stroke-width=".055">
      <circle v-if="mark.shape === 'circle'" r=".5" />
      <rect v-else-if="mark.shape === 'square'" x="-.5" y="-.5" width="1" height="1" />
      <polygon v-else :points="degreePolygon(mark.shape)" />
    </g>
  </svg>
</template>
