<script setup lang="ts">
import { computed, ref, watchPostEffect } from 'vue';
import type { AlignmentFaceObservationEdits } from './alignment-face-observation.ts';
import {
  alignmentProjectedPrismGeometry, alignmentProjectedPrismNativeRaster, type AlignmentProjectedPrismInput,
} from './alignment-projected-prism.ts';

const props = defineProps<{data:AlignmentProjectedPrismInput; observationEdits?:AlignmentFaceObservationEdits}>();
const result = computed(()=>{
  try {
    const g = alignmentProjectedPrismGeometry(props.data,props.observationEdits);
    const raster = props.data.displaySampling === 'native-pixel-centers' ? alignmentProjectedPrismNativeRaster(g) : null;
    return {g,raster,error:''};
  } catch(cause) {
    return {g:null,raster:null,error:cause instanceof Error?cause.message:String(cause)};
  }
});
const canvas = ref<HTMLCanvasElement>();
watchPostEffect(()=>{
  const raster = result.value.raster;
  const ctx = canvas.value?.getContext('2d');
  if (!raster || !ctx) return;
  const image = ctx.createImageData(raster.width,raster.height);
  image.data.set(raster.pixels);
  ctx.putImageData(image,0,0);
});
const points = (value: readonly (readonly [number,number])[])=>value.map(p=>p.join(',')).join(' ');
</script>

<template>
  <p v-if="result.error" role="status">{{ result.error }}</p>
  <canvas v-else-if="result.raster" ref="canvas" role="img" aria-label="Projected liquid crystal orientation rectangle"
    :width="result.raster.width" :height="result.raster.height" :data-input-kind="data.inputKind"
    :data-alignment-bearing="result.g!.bearing" data-alignment-sampling="native-pixel-centers"
    style="display:block;image-rendering:pixelated" />
  <svg v-else-if="result.g" :viewBox="`0 0 ${result.g.frame.join(' ')}`" role="img"
    aria-label="Projected liquid crystal orientation rectangle" :data-input-kind="data.inputKind"
    :data-alignment-bearing="result.g.bearing" style="overflow:hidden">
    <polygon v-for="side in result.g.sides" :key="side.edge" :points="points(side.points)" :fill="side.color"
      :data-alignment-projected-side="side.edge" />
    <polygon :points="points(result.g.top)" :fill="result.g.topColor" data-alignment-projected-top />
  </svg>
</template>
