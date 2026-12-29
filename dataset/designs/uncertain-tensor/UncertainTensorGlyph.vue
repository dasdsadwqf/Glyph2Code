<script setup lang="ts">
import { computed, ref, useId, watchPostEffect } from 'vue';
import { eigenmodePixels } from './uncertain-eigenmode';
import { uncertainLayers, type UncertainTensor } from '../_shared/uncertain-tensor';

const props=defineProps<{ data:UncertainTensor }>();
const smooth=useId();
const canvas=ref<HTMLCanvasElement>();
const layers=computed(()=>props.data.eigenmode ? [] : uncertainLayers(props.data));

watchPostEffect(()=>{
  const mode=props.data.eigenmode;
  const context=canvas.value?.getContext('2d');
  if (!context||!mode) return;
  const buffer=context.createImageData(...props.data.frame);
  buffer.data.set(eigenmodePixels(props.data,mode));
  context.putImageData(buffer,0,0);
});
</script>

<template>
  <canvas v-if="data.eigenmode" ref="canvas" :width="data.frame[0]" :height="data.frame[1]" role="img"
    aria-label="Overlay of positive and negative eigenmodes" class="uncertain-tensor" />
  <svg v-else :viewBox="`0 0 ${data.frame[0]} ${data.frame[1]}`" role="img" aria-label="Second-order tensor and covariance"
    class="uncertain-tensor">
    <defs>
      <filter :id="smooth" x="-15%" y="-18%" width="130%" height="136%" color-interpolation-filters="sRGB">
        <feGaussianBlur stdDeviation="1.16" />
      </filter>
    </defs>
    <g :transform="`translate(${data.center.join(' ')})`">
      <g v-for="(layer,i) in layers" :key="i" :opacity="layer.opacity" :filter="`url(#${smooth})`"
        :data-uncertain-layer="i">
        <polygon v-for="(face,j) in layer.polygons" :key="j" :points="face.points"
          :fill="face.fill" :stroke="face.fill" stroke-width=".55" />
      </g>
    </g>
  </svg>
</template>

<style scoped>
.uncertain-tensor { display:block; width:100%; max-height:100%; }
</style>
