<script setup lang="ts">
import{computed,ref,watchPostEffect}from'vue';import{tensorNormalPixels,type TensorNormalData}from'./tensor-normal';
const props=defineProps<{data:TensorNormalData}>(),canvas=ref<HTMLCanvasElement>();
const result=computed(()=>{try{return{image:tensorNormalPixels(props.data),error:''};}catch(e){return{image:null,error:e instanceof Error?e.message:String(e)};}});
watchPostEffect(()=>{const c=canvas.value,im=result.value.image;if(!c||!im)return;c.width=im.width;c.height=im.height;const ctx=c.getContext('2d');if(!ctx)return;const buffer=ctx.createImageData(im.width,im.height);buffer.data.set(im.pixels);ctx.putImageData(buffer,0,0);if(im.geometry.marker){ctx.fillStyle=props.data.render.mean;ctx.font=`${props.data.render.stateSize}px Arial`;ctx.textAlign='center';ctx.fillText(im.geometry.marker,props.data.center[0]-im.geometry.viewBox[0],props.data.center[1]-im.geometry.viewBox[1]+props.data.render.stateSize*.3);}});
</script>
<template><p v-if="result.error" role="status">{{result.error}}</p><canvas v-else ref="canvas" role="img" aria-label="Tensor normal distribution confidence glyph" :data-tensor-normal-status="result.image?.geometry.status" :data-mode="data.mode" :data-degenerate="result.image?.geometry.degenerate"/></template>
