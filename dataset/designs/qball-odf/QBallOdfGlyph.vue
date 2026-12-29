<script setup lang="ts">
import { ref, watchPostEffect } from 'vue';
import { qBallOdfPixels, type QBallOdf } from '../_shared/qball-odf';

const props=defineProps<{ data:QBallOdf }>();
const canvas=ref<HTMLCanvasElement>();
watchPostEffect(()=>{
  const context=canvas.value?.getContext('2d');
  if (!context) return;
  const buffer=context.createImageData(...props.data.frame);
  buffer.data.set(qBallOdfPixels(props.data));
  context.putImageData(buffer,0,0);
});
</script>

<template>
  <canvas ref="canvas" :width="data.frame[0]" :height="data.frame[1]" role="img" aria-label="Q-ball spherical harmonic orientation distribution"
    class="qball-odf" />
</template>

<style scoped>
.qball-odf { display:block; width:100%; max-height:100%; object-fit:contain; }
</style>
