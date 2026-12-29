<script setup lang="ts">
import {ref, shallowRef, watch, watchPostEffect} from 'vue';
import {
  eigenvalueManifoldPixels,
  type EigenvalueManifoldData, type EigenvalueManifoldPixels,
} from '../_shared/eigenvalue-manifold';

const props = withDefaults(defineProps<{data: EigenvalueManifoldData; showBands?: boolean}>(), {showBands: true});
const canvas = ref<HTMLCanvasElement>();
const image = shallowRef<EigenvalueManifoldPixels>();
const error = ref('');

watch([() => props.data, () => props.showBands], ([data, showBands]) => {
  try {
    image.value = eigenvalueManifoldPixels(data, showBands);
    error.value = '';
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
}, {immediate: true, deep: true});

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
  <canvas v-if="image" ref="canvas" class="eigenvalue-manifold"
    :width="image.width" :height="image.height" role="img" aria-label="Eigenvalue manifold tensor glyph"
    :data-input-kind="image.inputKind" :data-manifold-family="image.family"
    :data-manifold-state="image.state" :data-manifold-class="image.deviatorClass ?? 'unknown'"
    :data-manifold-mode="image.mode ?? 'unknown'" :data-manifold-mode-evidence="image.modeEvidence"
    :data-manifold-mode-interval="image.openModeInterval?.join(' ')"
    :data-manifold-body-axis="image.bodyAxis ?? 'unknown'" :data-manifold-band-axes="image.bandAxes.join(' ')"
    :data-manifold-ink="image.inkPixels" :data-manifold-major-band="image.majorBandPixels"
    :data-manifold-minor-band="image.minorBandPixels" :data-manifold-clipped="image.clipped"
    data-manifold-renderer="cpu" />
  <p v-if="error" role="alert" data-manifold-error>{{ error }}</p>
  <p v-else-if="image?.state === 'unknown'" role="status">Three unknown eigenvalues prevent computation of deviatoric mode.</p>
  <p v-else-if="image?.state === 'zero-deviator'" role="status">Zero deviator. Mode undefined.</p>
</template>

<style scoped>
.eigenvalue-manifold {
  display: block;
  width: 100%;
  max-height: 100%;
  object-fit: contain;
}
</style>
