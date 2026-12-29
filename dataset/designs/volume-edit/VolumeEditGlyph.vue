<script setup lang="ts">
import { computed, onMounted, ref, watchEffect } from 'vue';
import { maximumProjection, outlineColor, projectedColor, projectedInk, type VolumeEditData } from './volumeEdit';

const props = defineProps<{ data: VolumeEditData; editGain?: number; layeredOpacity?: boolean }>();
const canvas = ref<HTMLCanvasElement>();
const layer = ref<HTMLCanvasElement>();
onMounted(() => { layer.value = document.createElement('canvas'); });

const projection = computed(() => maximumProjection(props.data.grid[2], props.data.grid[3], props.data.slices));

watchEffect(() => {
  const context = canvas.value?.getContext('2d');
  const raster = layer.value;
  const painter = raster?.getContext('2d');
  if (!context || !raster || !painter) return;
  const data = props.data;
  const [x, y, radius] = data.circle;
  const [left, top, width, height] = data.grid;
  const [,, frameWidth, frameHeight] = data.reference;
  const opacity = Math.max(0, Math.min(1, data.opacity));
  const gain = props.editGain ?? 1;

  raster.width = width;
  raster.height = height;
  const pixels = painter.createImageData(width, height);
  const { object, edit } = projection.value;
  for (let i=0; i<object.length; i++) {
    if (props.layeredOpacity) {
      const ink = projectedInk(object[i], edit[i], data.operation, gain);
      pixels.data.set([...ink.color, 255*opacity*ink.coverage], i*4);
    } else {
      const color = projectedColor(object[i], edit[i], data.operation, gain);
      pixels.data.set([...color, 255], i*4);
    }
  }
  painter.putImageData(pixels, 0, 0);

  context.clearRect(0, 0, frameWidth, frameHeight);
  context.save();
  context.beginPath();
  if (data.shape === 'round') context.arc(x, y, radius, 0, Math.PI*2);
  else context.rect(x-radius, y-radius, radius*2, radius*2);
  context.fillStyle = '#fff';
  if (props.layeredOpacity) context.globalAlpha = 1 - (1 - opacity)**2;
  context.fill();
  if (props.layeredOpacity) context.globalAlpha = opacity;
  context.strokeStyle = outlineColor(data.operation);
  context.lineWidth = data.selected ? 4.4 : 1.65;
  context.stroke();
  if (props.layeredOpacity) context.globalAlpha = 1;
  context.clip();
  context.imageSmoothingEnabled = false;
  context.drawImage(raster, left, top);
  context.restore();

  if (props.layeredOpacity) return;
  context.save();
  context.globalCompositeOperation = 'destination-in';
  context.globalAlpha = opacity;
  context.fillStyle = '#fff';
  context.fillRect(0, 0, frameWidth, frameHeight);
  context.restore();
});
</script>

<template>
  <canvas ref="canvas" :width="data.reference[2]" :height="data.reference[3]" role="img"
    aria-label="Volume segmentation correction glyph" class="volume-edit-glyph" />
</template>

<style scoped>
.volume-edit-glyph { display: block; width: 100%; height: 100%; object-fit: contain; }
</style>
