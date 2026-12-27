<script setup lang="ts">
import { computed, useTemplateRef, watchPostEffect } from 'vue';
import { sbssKernelGeometry, type SbssKernelData, type SbssKernelDisplay } from '../../../tools/glyph-review/glyph-reproduction/sbss-kernel';
import { paintSbssKernelPublication, planSbssKernelPublication,
  type SbssKernelPublicationRegistration } from '../../../tools/glyph-review/glyph-reproduction/sbss-kernel-publication-sampling';

const props = defineProps<{data: SbssKernelData; display: SbssKernelDisplay;
  registration: SbssKernelPublicationRegistration}>();
const canvas = useTemplateRef<HTMLCanvasElement>('canvas');
const geometry = computed(() => sbssKernelGeometry(props.data));

watchPostEffect(() => {
  const target = canvas.value;
  const shape = geometry.value;
  if (!target) return;
  if (shape.path && shape.inner !== null && shape.outer !== null) {
    const scale = props.display.nativePixelScale[0];
    const display = { ...props.display, innerRadiusNativePx: shape.inner/scale,
      outerRadiusNativePx: shape.outer/scale, innerStrokeWidthNativePx: shape.innerStroke/scale,
      outerStrokeWidthNativePx: shape.outerStroke/scale };
    paintSbssKernelPublication(target, planSbssKernelPublication({inputKind:'display-proxy', record:null, display}, props.registration));
  } else {
    const ctx = target.getContext('2d');
    if (!ctx) throw new Error('Canvas unavailable');
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0,0,target.width,target.height);
  }
  target.dataset.printRendered = 'true';
});
</script>

<template>
  <canvas ref="canvas" :width="geometry.viewBox[2]" :height="geometry.viewBox[3]" role="img"
    aria-label="SBSS spatial kernel" :data-state="geometry.state" :data-inner="geometry.path && geometry.inner ? geometry.inner : undefined"
    :data-outer="geometry.path ? geometry.outer : undefined" />
</template>
