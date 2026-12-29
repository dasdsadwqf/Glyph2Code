<script setup lang="ts">
import { computed } from 'vue';
import { objectiveSector, paretoObjectives, polarPoint, type ParetoRadialData } from '../_shared/pareto-radial';

const props = defineProps<{ data: ParetoRadialData }>();
const guides = computed(() => paretoObjectives.map((_, i) => polarPoint(props.data.radius, -90 + i * 72)));
const crosses = computed(() => Array.from({ length: 23 }, (_, i) => polarPoint(props.data.radius, i * 360 / 23)));
</script>

<template>
  <svg :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="Traffic objective radial bars">
    <g :transform="`translate(${data.center.join(' ')})`">
      <circle :r="data.radius" fill="white" stroke="#808080" stroke-width=".177" />
      <path v-for="(objective,i) in paretoObjectives" :key="objective.label" :data-objective="i"
        :fill="data.palette?.[i] ?? objective.fill" :d="objectiveSector(data.values[i], data.radius, i, data.scale)"
        stroke="#808080" stroke-width=".177" />
      <line v-for="([x,y],i) in guides" :key="i" x1="0" y1="0" :x2="x" :y2="y"
        stroke="#808080" stroke-width=".177" />
      <circle v-if="data.marker === 'focus'" :r="data.radius" fill="none" stroke="yellow" stroke-width="2.128" />
      <g v-if="data.marker === 'basket'" stroke="black" stroke-width=".355">
        <path v-for="([x,y],i) in crosses" :key="i" :d="`M${x - 1.064} ${y}h2.128 M${x} ${y - 1.064}v2.128`" />
      </g>
    </g>
  </svg>
</template>
