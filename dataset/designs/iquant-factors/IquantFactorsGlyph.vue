<script setup lang="ts">
import { computed } from 'vue';
import { projectFactor, type FactorMonth } from './iquant-factors';

const props = defineProps<{ data: FactorMonth }>();
const circles = computed(() => props.data.factors.map(factor => projectFactor(factor, props.data.baseline, props.data.radiusScale)));
</script>

<template>
  <svg role="img" aria-label="iQUANT monthly factor glyph" :viewBox="data.frame.join(' ')">
    <circle v-for="(circle, i) in circles" :key="i" v-bind="circle" :data-iquant-factor="i" />
    <g stroke="#151515" stroke-width="1.8">
      <line :x1="data.frame[0]" :x2="data.frame[0]+data.frame[2]" :y1="data.baseline" :y2="data.baseline" />
      <line :x1="data.dateX" :x2="data.dateX" :y1="data.baseline" :y2="data.baseline+13" />
    </g>
    <text :x="data.dateX" :y="data.baseline+35" fill="#151515" text-anchor="middle"
      font-family="Arial, sans-serif" font-size="21">{{ data.month }}</text>
  </svg>
</template>
