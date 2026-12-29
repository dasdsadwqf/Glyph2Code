<script setup lang="ts">
import{computed,ref,watchPostEffect}from'vue';import{chromatinPixels,type ChromatinData}from'./chromatin';
const props=defineProps<{data:ChromatinData}>(),canvas=ref<HTMLCanvasElement>();
const result=computed(()=>{try{return{image:chromatinPixels(props.data),error:''};}catch(e){return{image:null,error:e instanceof Error?e.message:String(e)};}});
watchPostEffect(()=>{const im=result.value.image,c=canvas.value;if(!c||!im)return;c.width=im.width;c.height=im.height;const ctx=c.getContext('2d');if(!ctx)return;const buffer=ctx.createImageData(im.width,im.height);buffer.data.set(im.pixels);ctx.putImageData(buffer,0,0);});
</script>
<template><p v-if="result.error" role="status">{{result.error}}</p><canvas v-else ref="canvas" role="img" aria-label="Three-dimensional chromatin region summary glyph" data-chromatin :data-mode="data.mode" :data-input="data.inputKind" :data-topology="result.image?.topology" :data-points="result.image?.region?.count"/></template>
