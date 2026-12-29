<script setup lang="ts">
import { ref, watchEffect } from 'vue';
import { pixelCells, type DimensionProfile, type VarPixelInstance } from './var-pixel';

const props = defineProps<{
  data: VarPixelInstance;
  profile: DimensionProfile;
  selectionShift?: number;
  colorGain?: number;
}>();
const canvas = ref<HTMLCanvasElement>();
const side = 240;
const bins = document.createElement('canvas');
const binContext = bins.getContext('2d');

watchEffect(() => {
  const context = canvas.value?.getContext('2d');
  if (!context || !binContext) return;
  const { columns, bands } = props.profile;
  bins.width = columns;
  bins.height = bands;
  const pixels = binContext.createImageData(columns, bands);
  for (const { x, y, color } of pixelCells(props.profile, props.data.opacity, props)) {
    pixels.data.set([...color, 255], (y*columns+x)*4);
  }
  binContext.putImageData(pixels, 0, 0);
  const [left, top, width, height] = props.data.frame;
  context.fillStyle = 'black';
  context.fillRect(0, 0, side, side);
  context.imageSmoothingEnabled = false;
  context.drawImage(bins, left*side, top*side, width*side, height*side);
});
</script>

<template>
  <canvas ref="canvas" :width="side" :height="side" role="img" aria-label="VaR dimension glyph" class="var-pixel-glyph" />
</template>

<style scoped>
.var-pixel-glyph { display: block; width: 100%; height: 100%; object-fit: contain; }
</style>
