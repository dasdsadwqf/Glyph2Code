<script setup lang="ts">
import { ref, watchEffect } from 'vue';
import { paintAnalyticRadar, paintAngularRadar, paintMeasuredRadar,
  type AnalyticRadarData, type AngularRadarData, type MeasuredRadarData } from '../flow-radar';

const props = defineProps<{ values: AnalyticRadarData | AngularRadarData | MeasuredRadarData }>();
const canvas = ref<HTMLCanvasElement>();
const side = 256;
watchEffect(() => {
  const context = canvas.value?.getContext('2d');
  if (!context) return;
  if ('spanDegrees' in props.values) paintAngularRadar(context, props.values, side);
  else if ('samples' in props.values) paintMeasuredRadar(context, props.values, side);
  else paintAnalyticRadar(context, props.values, side);
}, { flush: 'post' });
</script>

<template>
  <canvas ref="canvas" :width="side" :height="side" role="img" aria-label="Flow Radar direction series" />
</template>
