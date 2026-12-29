<script setup lang="ts">
import { computed } from 'vue';
import { difflineMarks, type DifflineData } from './diffline';

const props = defineProps<{ data: DifflineData }>();
const marks = computed(() => difflineMarks(props.data));
const viewBox = computed(() => {
  const p = props.data.strokeWidth / 2;
  const left = Math.min(0, ...marks.value.map(mark => mark.x - p));
  const top = Math.min(0, ...marks.value.map(mark => mark.y - p));
  const right = Math.max(props.data.frame[0], ...marks.value.map(mark => mark.x + mark.length + p));
  const bottom = Math.max(props.data.frame[1], ...marks.value.map(mark => mark.y + mark.height + p));
  return `${left} ${top} ${right-left} ${bottom-top}`;
});
const stroke = computed(() => props.data.variant === 'rectangular' ? '#888' : '#777');
</script>

<template>
  <svg :viewBox="viewBox" role="img" aria-label="Diffline text difference">
    <g v-for="(part,i) in marks" :key="i" :fill="part.fill" :stroke="stroke" :stroke-width="data.strokeWidth">
      <polygon v-if="part.points" :points="part.points.map(p => p.join(',')).join(' ')" />
      <rect v-else :x="part.x" :y="part.y" :width="part.length" :height="part.height"
        :rx="part.rx" :ry="part.ry" />
      <line v-if="part.diagonal" :x1="part.x" :y1="part.y" :x2="part.x + part.length" :y2="part.y + part.height" />
    </g>
  </svg>
</template>
