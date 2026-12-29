<script setup lang="ts">
import { computed } from 'vue';
import { projectFlowArrow, type FlowArrowData } from '../field-arrow';
const props = defineProps<{ values: FlowArrowData }>();
const arrow = computed(() => projectFlowArrow(props.values.bearing, props.values.magnitude, props.values.profile));
const outlined = computed(() => props.values.profile === 'outline');
const frame = computed(() => Math.max(33, props.values.magnitude+5));
</script>

<template>
  <svg :viewBox="`${-frame/2} ${-frame/2} ${frame} ${frame}`" role="img" aria-label="Flow Radar direction arrow">
    <rect v-if="outlined" :x="-frame/2" :y="-frame/2" :width="frame" :height="frame" fill="#050505" />
    <polygon :points="arrow.points.map(point => point.join(',')).join(' ')"
      :transform="`rotate(${arrow.angle})`" :fill="outlined ? 'none' : '#000'"
      :stroke="outlined ? '#e8e8e8' : 'none'" stroke-width=".28" stroke-linejoin="round" />
  </svg>
</template>
