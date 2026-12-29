<script setup lang="ts">
import { computed, ref, watchPostEffect } from 'vue';
import { schultzPixels, type SchultzTensorData } from './schultzTensor';
const props=defineProps<{data:SchultzTensorData}>();
const canvas=ref<HTMLCanvasElement>();
const image=computed(()=>schultzPixels(props.data));
watchPostEffect(()=>{
  const context=canvas.value?.getContext('2d');
  if(!context)return;
  const pixels=context.createImageData(image.value.width,image.value.height);
  pixels.data.set(image.value.pixels);context.putImageData(pixels,0,0);
});
</script>
<template>
  <canvas ref="canvas" :width="image.width" :height="image.height" :data-origin="image.origin.join(' ')"
    role="img" aria-label="Schultz–Kindlmann signed tensor glyph" class="signed-tensor" />
</template>
<style scoped>
.signed-tensor{display:block;width:100%;max-height:100%;object-fit:contain}
</style>
