<script setup lang="ts">
import { computed } from 'vue';
import { riskKiviatPoints, riskKiviatAxes, riskKiviatColor, type RiskKiviatData } from './riskKiviat';

const props = defineProps<{ data: RiskKiviatData }>();
const points = computed(() => riskKiviatPoints(props.data).map(point => point.join(',')).join(' '));
const axes = computed(() => riskKiviatAxes(props.data));
const color = computed(() => riskKiviatColor(props.data));
</script>

<template>
  <svg :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="Patient attributes and survival probability Kiviat plot">
    <rect width="100%" height="100%" fill="white" />
    <path v-for="axis in axes" :key="`background-${axis.label}`" :d="axis.ticks" fill="none" stroke="#e5e5e5" stroke-width="1.4" />
    <polygon data-patient-profile :points="points" :fill="color" stroke="#202124" :stroke-width="data.radius * .009" />
    <g v-for="axis in axes" :key="axis.label">
      <path :d="axis.ticks" fill="none" stroke="#6d6d6d" stroke-opacity=".12" stroke-width="1.1" />
      <text :x="axis.labelPoint[0]" :y="axis.labelPoint[1]"
            :font-size="data.labelSize" fill="#a8aaac" stroke="#f7f7f7" :stroke-width="data.labelSize * .065"
            text-anchor="middle" dominant-baseline="middle" paint-order="stroke fill" font-family="Arial, sans-serif">{{ axis.label }}</text>
    </g>
  </svg>
</template>
