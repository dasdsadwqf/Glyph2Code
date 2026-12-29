<script setup lang="ts">
import { computed } from 'vue';
import { prismGeometry, type Prism } from './prism';

const props = defineProps<{ data: Prism }>();
const marks = computed(() => prismGeometry(props.data));
</script>

<template>
  <svg :viewBox="`0 0 ${data.frame[0]} ${data.frame[1]}`" role="img" aria-label="GeneticPrism paper impact hexagon">
    <polygon v-for="(mark,i) in marks" :key="i" :points="mark.points" :fill="mark.fill" :data-prism-role="mark.role" />
    <text v-if="data.label" :x="data.center[0]" :y="data.center[1]" text-anchor="middle" dominant-baseline="central"
      :font-size="(marks[0]?.radius ?? 0)*.84" font-family="Arial, sans-serif" fill="#131313" data-prism-label>{{ data.label }}</text>
  </svg>
</template>
