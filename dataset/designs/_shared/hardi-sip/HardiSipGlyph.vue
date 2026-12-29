<script setup lang="ts">
import { ref, watchEffect } from 'vue';
import { renderSip, type SipProjection } from './hardi-sip';

const props = defineProps<{ values: SipProjection; scales?: readonly number[] }>();
const canvas = ref<HTMLCanvasElement>();
watchEffect(() => {
  const target = canvas.value;
  if (!target) return;
  const { width, height, rgba } = renderSip(props.values, props.scales);
  target.width = width;
  target.height = height;
  const context = target.getContext('2d');
  if (!context) return;
  const image = context.createImageData(width, height);
  image.data.set(rgba);
  context.putImageData(image, 0, 0);
}, { flush: 'post' });
</script>

<template>
  <canvas ref="canvas" role="img" aria-label="HARDI shape inclusion probability projection" />
</template>
