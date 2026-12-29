<script setup lang="ts">
import {computed,ref,watchPostEffect} from 'vue';
import {criticalPoint4dPixels} from './field4d-render';
import type {CriticalPoint4dData} from './field4d';
const props=defineProps<{data:CriticalPoint4dData}>();
const canvas=ref<HTMLCanvasElement>();
// Number inputs are briefly empty while editing. Keep the strict numeric API separate
// from that transient UI state; a zero real part simply hides the corresponding block.
const image=computed(()=>criticalPoint4dPixels({...props.data,blocks:props.data.blocks.map(block=>{
  const value=Number(block.real);return {...block,real:Number.isFinite(value)?value:0};
})}));
watchPostEffect(()=>{
  const context=canvas.value?.getContext('2d');if(!context)return;
  const buffer=context.createImageData(image.value.width,image.value.height);
  buffer.data.set(image.value.pixels);context.putImageData(buffer,0,0);
});
</script>
<template>
 <canvas ref="canvas" :width="image.width" :height="image.height" role="img" aria-label="Critical point glyph for a four-dimensional vector field" class="critical-point-4d" />
</template>
<style scoped>.critical-point-4d{display:block;width:100%;max-height:100%;object-fit:contain}</style>
