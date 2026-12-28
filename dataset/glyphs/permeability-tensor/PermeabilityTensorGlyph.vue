<script setup lang="ts">
import { ref, shallowRef, watch, watchPostEffect } from 'vue';
import { permeabilityTensorPixels, type PermeabilityTensorInput } from './permeability-tensor';

const props = defineProps<{ data: PermeabilityTensorInput; fitViewport?: boolean }>();
const canvas = ref<HTMLCanvasElement>();
const image = shallowRef<ReturnType<typeof permeabilityTensorPixels>>();
const error = ref('');

watch([() => props.data, () => props.fitViewport], ([data, fitViewport]) => {
  try {
    image.value = permeabilityTensorPixels(data, fitViewport);
    error.value = '';
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
}, { deep: true, immediate: true });

watchPostEffect(() => {
  const context = canvas.value?.getContext('2d');
  const snapshot = image.value;
  if (!context || !snapshot) return;
  const bitmap = context.createImageData(snapshot.width, snapshot.height);
  bitmap.data.set(snapshot.pixels);
  context.putImageData(bitmap, 0, 0);
});
</script>

<template>
  <canvas v-if="image" ref="canvas" class="permeability-tensor"
    :width="image.width" :height="image.height" role="img" aria-label="地质体网格单元的渗透率张量"
    :data-input-kind="image.inputKind" :data-permeability-state="image.state"
    :data-origin="fitViewport ? image.origin.join(' ') : undefined"
    :data-permeability-axis-radii="image.axisRadii?.join(' ') ?? 'unknown'"
    :data-permeability-magnitude="image.magnitude ?? 'unknown'" />
  <p v-if="error" role="alert" data-permeability-error>{{ error }}</p>
  <p v-else-if="image?.state === 'unknown'" role="status">部分渗透率分量未知。</p>
  <p v-else-if="image?.state === 'zero'" role="status">三个渗透率分量均为零。</p>
  <p v-else-if="image?.state === 'degenerate'" role="status">零轴半径使三维椭球退化。</p>
</template>

<style scoped>
.permeability-tensor {
  display: block;
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
}
</style>
