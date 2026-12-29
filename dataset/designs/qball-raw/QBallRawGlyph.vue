<script setup lang="ts">
import { ref, watchPostEffect } from 'vue';
import { qBallRawPixels, type QBallRawSignal } from './qball-raw';

const { data }=defineProps<{data:QBallRawSignal}>();
const canvas=ref<HTMLCanvasElement>();
watchPostEffect(()=>{
  const context=canvas.value?.getContext('2d');
  if (!context) return;
  const buffer=context.createImageData(...data.frame);
  buffer.data.set(qBallRawPixels(data));
  context.putImageData(buffer,0,0);
});
</script>

<template>
  <canvas ref="canvas" :width="data.frame[0]" :height="data.frame[1]" role="img"
    aria-label="Spherical Voronoi dictionary of Q-ball diffusion amplitudes" class="qball-raw" />
</template>
