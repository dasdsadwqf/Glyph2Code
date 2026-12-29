<script setup lang="ts">
import { ref, watchEffect } from 'vue';
import { rasterizeDiffusion, type DiffusionVariation } from '../_shared/diffusion-variation';

const props = defineProps<{ data: DiffusionVariation }>();
const canvas = ref<HTMLCanvasElement>();
watchEffect(() => {
  const target = canvas.value;
  const context = target?.getContext('2d');
  if (!target || !context) return;
  const [width,height] = props.data.frame;
  target.width = width;
  target.height = height;
  const image = context.createImageData(width,height);
  image.data.set(rasterizeDiffusion(props.data));
  context.putImageData(image,0,0);
}, { flush: 'post' });
</script>

<template>
  <canvas ref="canvas" role="img" aria-label="Diffusion tensor uncertainty glyph" />
</template>
