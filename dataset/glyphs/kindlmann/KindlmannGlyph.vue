<script setup lang="ts">
import { computed,ref,watchPostEffect } from 'vue';
import { kindlmannSurface, type KindlmannShape, type TensorPole, type KindlmannView } from '../_shared/tensor';
import {kindlmannPixels} from './kindlmann-raster';

const props = defineProps<{
  shape: KindlmannShape;
  linear: number;
  planar: number;
  gamma: number;
  alpha: number;
  beta: number;
  cylinderPole?: TensorPole;
  view?: KindlmannView;
}>();
const canvas=ref<HTMLCanvasElement>();
const image=computed(()=>props.view?.smooth?kindlmannPixels({shape:props.shape,linear:props.linear,planar:props.planar,gamma:props.gamma,view:props.view}):undefined);
watchPostEffect(()=>{
  const context=canvas.value?.getContext('2d'),im=image.value;if(!context||!im)return;
  const data=context.createImageData(im.width,im.height);data.data.set(im.pixels);context.putImageData(data,0,0);
});
const model = computed(() => kindlmannSurface(props.shape,props.linear,props.planar,props.gamma,
  props.alpha,props.beta,props.cylinderPole,props.view));
const extent = computed(() => Math.max(22,1.15*Math.max(0,...model.value.faces.map(face => face.extent))));
const placement=computed(()=>{
  const view=props.view;
  if(!view?.frame||!view.center||!view.scale)return undefined;
  const scale=view.scale/44,[cx,cy]=view.center;
  const points=model.value.faces.flatMap(f=>f.points.split(' ').map(p=>p.split(',').map(Number)));
  for(const axis of model.value.axes??[])points.push(axis.start,axis.end);
  const x=points.map(p=>cx+scale*p[0]),y=points.map(p=>cy+scale*p[1]);
  const left=Math.min(0,Math.floor(Math.min(...x)-1)),top=Math.min(0,Math.floor(Math.min(...y)-1));
  const right=Math.max(view.frame[0],Math.ceil(Math.max(...x)+1)),bottom=Math.max(view.frame[1],Math.ceil(Math.max(...y)+1));
  return {viewBox:`${left} ${top} ${right-left} ${bottom-top}`,transform:`translate(${cx} ${cy}) scale(${scale})`};
});
</script>

<template>
  <canvas v-if="image" ref="canvas" :width="image.width" :height="image.height" :data-origin="image.origin.join(' ')"
    role="img" aria-label="Kindlmann 张量 glyph" class="posed-kindlmann" />
  <svg v-else :viewBox="placement?.viewBox??`-${extent} -${extent} ${2*extent} ${2*extent}`" role="img" aria-label="Kindlmann 张量 glyph"
    :data-alpha="model.alpha" :data-beta="model.beta" :data-pole="model.pole">
    <g :transform="placement?.transform">
    <polygon v-for="(face,i) in model.faces" :key="i" :points="face.points"
      :fill="shape === 'wire' ? '#fcfcfc' : `rgb(${face.shade} ${face.shade} ${face.shade})`"
      :stroke="shape === 'wire' ? '#8b8b8b' : `rgb(${face.shade} ${face.shade} ${face.shade})`"
      :stroke-width="shape === 'wire' ? .20 : .12" data-kindlmann-face />
    <line v-for="(axis,i) in model.axes??[]" :key="`axis${i}`" :x1="axis.start[0]" :y1="axis.start[1]"
      :x2="axis.end[0]" :y2="axis.end[1]" stroke="#111" stroke-width=".55" data-kindlmann-axis />
    </g>
  </svg>
</template>
<style scoped>.posed-kindlmann{display:block;width:100%;max-height:100%;object-fit:contain}</style>
