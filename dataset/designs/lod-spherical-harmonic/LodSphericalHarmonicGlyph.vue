<script setup lang="ts">
import {computed,ref,watchPostEffect} from 'vue';
import {lodSphericalHarmonicPixels,type LodSphericalHarmonicInput} from './lod-spherical-harmonic';

const props=defineProps<{data:LodSphericalHarmonicInput}>();
const canvas=ref<HTMLCanvasElement>();
type Frame=ReturnType<typeof lodSphericalHarmonicPixels>;
const result=computed<{frame:Frame|null;error:string}>(previous=>{
  try {
    return {frame:lodSphericalHarmonicPixels(props.data),error:''};
  } catch(error) {
    return {frame:previous?.frame??null,error:error instanceof Error?error.message:String(error)};
  }
});
watchPostEffect(()=>{
  const frame=result.value.frame,ctx=canvas.value?.getContext('2d');
  if (!ctx||!frame) return;
  const image=ctx.createImageData(frame.width,frame.height);
  image.data.set(frame.pixels);
  ctx.putImageData(image,0,0);
});
</script>

<template>
  <canvas v-if="result.frame" ref="canvas" :width="result.frame.width" :height="result.frame.height" role="img"
    :aria-label="`${result.frame.order}-order spherical harmonic surface`" :data-input-kind="result.frame.inputKind"
    :data-sh-order="result.frame.order" :data-sh-visible-pixels="result.frame.visiblePixels" />
  <p v-if="result.error" role="status">{{ result.error }}</p>
</template>

<style scoped>
canvas { display:block; width:100%; height:auto; object-fit:contain; }
</style>
