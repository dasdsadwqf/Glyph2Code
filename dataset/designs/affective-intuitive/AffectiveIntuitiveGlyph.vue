<script setup lang="ts">
import {computed,ref,watchPostEffect} from 'vue';
import {affectiveIntuitivePixels,type AffectiveIntuitiveData} from './affective-intuitive';
const props=defineProps<{data:AffectiveIntuitiveData}>();const canvas=ref<HTMLCanvasElement>();
const image=computed(()=>{try{return affectiveIntuitivePixels(props.data);}catch{return undefined;}});
watchPostEffect(()=>{if(!image.value)return;const ctx=canvas.value?.getContext('2d');if(!ctx)return;const buffer=ctx.createImageData(image.value.width,image.value.height);buffer.data.set(image.value.pixels);ctx.putImageData(buffer,0,0);});
</script>
<template>
 <canvas v-if="image" ref="canvas" :width="image.width" :height="image.height" role="img" aria-label="Intuitive affective state glyph" class="affective-intuitive" />
 <p v-else role="status">Enter 1–9 valid sentiment values.</p>
</template>
<style scoped>.affective-intuitive{display:block;width:100%;max-height:100%;object-fit:contain}</style>
