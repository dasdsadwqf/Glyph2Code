<script setup lang="ts">
import { computed } from 'vue';
import { pointEncoding, type EquipmentPointData } from './equipmentPoint';

const props = defineProps<{ data: EquipmentPointData }>();
const marks = computed(() => props.data.points.map(point =>
  pointEncoding(point, props.data.plot, props.data.reference, props.data.radiusUnit)));
</script>

<template>
  <svg :viewBox="`0 0 ${data.reference[2]} ${data.reference[3]}`" role="img" aria-label="Device status interval glyph">
    <circle v-for="(mark,index) in marks" :key="index" :cx="mark.center[0]" :cy="mark.center[1]" :r="mark.radius"
      :fill="mark.color" :stroke="mark.stroke" :stroke-width="mark.strokeWidth" :stroke-opacity="mark.strokeOpacity"
      :data-equipment-point="index" />
  </svg>
</template>
