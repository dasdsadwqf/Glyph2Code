<script setup lang="ts">
import {computed,useId} from 'vue';
import {basePlanePixels} from './tensor-base-plane-raster';
import type {BasePlaneData} from './tensor-base-plane';
const props=defineProps<{data:BasePlaneData}>();
const id='base-plane-'+useId().replace(/[^a-z0-9]/gi,'');
const result=computed(()=>{try{const image=basePlanePixels(props.data),c=document.createElement('canvas');c.width=image.width;c.height=image.height;const ctx=c.getContext('2d');if(!ctx)throw Error('Canvas2D unavailable');const buffer=ctx.createImageData(c.width,c.height);buffer.data.set(image.pixels);ctx.putImageData(buffer,0,0);return{...image,url:c.toDataURL(),error:''};}catch(e){return{url:undefined,viewBox:undefined,status:undefined,visibleStickPixels:undefined,matrix:undefined,error:e instanceof Error?e.message:String(e)};}});
</script>
<template><p v-if="result.error" role="status">{{result.error}}</p><svg v-else role="img" aria-label="General tensor base plane glyph" :viewBox="result.viewBox?.join(' ')" :data-tensor-status="result.status" :data-stick-pixels="result.visibleStickPixels" :data-tensor-matrix="JSON.stringify(result.matrix)"><defs><filter :id="id" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur :stdDeviation="data.softness"/></filter></defs><image :href="result.url" :x="result.viewBox?.[0]" :y="result.viewBox?.[1]" :width="result.viewBox?.[2]" :height="result.viewBox?.[3]" :filter="data.softness>0?`url(#${id})`:undefined"/></svg><p v-if="!result.error&&result.status==='zero'" role="note">Known zero tensor with no nonzero surface.</p></template>
