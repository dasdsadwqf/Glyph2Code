<script setup lang="ts">
import { ref, watchEffect } from 'vue';
import { paintTouchCountersApplet, type TouchCountersAppletGeometry, type TouchCountersAppletProfile } from './touchcounters-applet-sampling';

defineOptions({ inheritAttrs: false });
const props = defineProps<{ geometry: TouchCountersAppletGeometry; profile: TouchCountersAppletProfile }>();
const canvas = ref<HTMLCanvasElement>();
const error = ref('');

watchEffect(() => {
  const target = canvas.value;
  if (!target) return;
  try {
    const { width, height, pixels } = paintTouchCountersApplet(props.geometry, props.profile);
    const context = target.getContext('2d');
    if (!context) throw new Error('Cannot create TouchCounters source canvas');
    const image = context.createImageData(width,height);
    image.data.set(pixels);
    context.putImageData(image,0,0);
    target.dataset.appletRendered = 'true';
    error.value = '';
  } catch (e) {
    error.value = e instanceof Error ? e.message : String(e);
  }
}, { flush: 'post' });
</script>

<template>
  <canvas
    ref="canvas"
    :class="$attrs.class"
    :width="geometry.frame[0]"
    :height="geometry.frame[1]"
    style="display:block; max-width:100%; height:auto"
    role="img"
    aria-label="TouchCounters touch count (container uses)"
    :data-input-kind="geometry.inputKind"
    :data-mode="geometry.mode"
    :data-state="geometry.state"
    :data-record-id="geometry.recordId"
    :data-known-lit-count="geometry.knownLitCount"
    :data-overflow="geometry.overflow"
  />
  <p v-if="error" role="status">{{ error }}</p>
</template>
