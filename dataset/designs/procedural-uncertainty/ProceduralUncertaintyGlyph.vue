<script setup lang="ts">
import { ref, watchEffect } from 'vue';
import { rasterizeUncertainty, type ProceduralUncertaintyData } from './procedural-uncertainty';

const props = defineProps<{ values: ProceduralUncertaintyData }>();
const canvas = ref<HTMLCanvasElement>();
watchEffect(() => {
  const target = canvas.value;
  if (!target) return;
  const { side, rgba } = rasterizeUncertainty(props.values);
  target.width = target.height = side;
  const context = target.getContext('2d');
  if (!context) return;
  const image = context.createImageData(side, side);
  image.data.set(rgba);
  context.putImageData(image, 0, 0);
}, { flush: 'post' });
</script>

<template>
  <canvas ref="canvas" role="img" aria-label="Procedural uncertainty glyph" />
</template>
