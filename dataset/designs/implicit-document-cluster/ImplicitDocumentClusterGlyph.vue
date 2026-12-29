<script setup lang="ts">
import { ref, shallowRef, watch, watchPostEffect } from 'vue';
import { implicitDocumentClusterPixels, type ClusterFieldInput, type ClusterFieldPixels } from './implicit-document-cluster';

const props = defineProps<{ data: ClusterFieldInput }>();
const canvas = ref<HTMLCanvasElement>();
const image = shallowRef<ClusterFieldPixels>();
const error = ref('');

watch(() => props.data, value => {
  try {
    image.value = implicitDocumentClusterPixels(value);
    error.value = '';
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
}, { immediate: true, deep: true });

watchPostEffect(() => {
  const snapshot = image.value;
  const context = canvas.value?.getContext('2d');
  if (!snapshot || !context) return;
  const bitmap = context.createImageData(snapshot.width, snapshot.height);
  bitmap.data.set(snapshot.pixels);
  context.putImageData(bitmap, 0, 0);
});
</script>

<template>
  <canvas v-if="image" ref="canvas" class="implicit-document-cluster" :width="image.width" :height="image.height"
    role="img" aria-label="Document corpus cluster isosurface" :data-input-kind="image.inputKind"
    :data-cluster-ink="image.inkPixels" :data-cluster-state="image.state" data-cluster-renderer="cpu" />
  <p v-if="error" role="alert" data-cluster-error>{{ error }}</p>
  <p v-else-if="image?.state === 'empty'" role="status">No visible isosurface at the current threshold.</p>
</template>

<style scoped>
.implicit-document-cluster {
  display: block;
  width: 100%;
  max-height: 100%;
  object-fit: contain;
}
</style>
