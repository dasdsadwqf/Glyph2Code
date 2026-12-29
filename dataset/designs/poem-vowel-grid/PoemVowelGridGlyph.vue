<script setup lang="ts">
import { computed, useId, useTemplateRef, watchPostEffect } from 'vue';
import { vowelGridGeometry, type VowelGridInput } from './poem-vowel-grid';

import { vowelGridPublicationPixels } from './poem-vowel-grid-publication';

const props=defineProps<{data:VowelGridInput}>();
const glyph=computed(()=>vowelGridGeometry(props.data));
const id=useId();
const publication=computed(()=>vowelGridPublicationPixels(props.data));
const canvas=useTemplateRef<HTMLCanvasElement>('publicationCanvas');
watchPostEffect(()=>{
  const image=publication.value;
  const context=canvas.value?.getContext('2d',{alpha:false});
  if (!image || !context) return;
  const output=context.createImageData(image.width,image.height);
  output.data.set(image.rgba);
  context.putImageData(output,0,0);
});
</script>

<template>
  <canvas v-if="publication" ref="publicationCanvas" :width="publication.width" :height="publication.height"
    role="img" aria-label="Vowel position grid glyph" :data-input-kind="data.inputKind"
    data-poem-vowel-publication="source-grid-coverage-4x4" />
  <svg v-else xmlns="http://www.w3.org/2000/svg" :viewBox="`0 0 ${glyph.frame.join(' ')}`" overflow="hidden"
    role="img" aria-label="Vowel position grid glyph" :data-input-kind="data.inputKind">
    <rect width="100%" height="100%" fill="white" />
    <defs>
      <template v-for="cell in glyph.cells" :key="cell.index">
        <filter v-if="cell.edgeSoftness>0" :id="id+'-cell-'+cell.index" x="-25%" y="-25%" width="150%" height="150%"
          color-interpolation-filters="sRGB"><feGaussianBlur :stdDeviation="cell.edgeSoftness" /></filter>
      </template>
    </defs>
    <g v-for="cell in glyph.cells" :key="cell.index" :data-poem-vowel-role="cell.role"
      :data-frontness="cell.column" :data-height="cell.row"
      :filter="cell.edgeSoftness>0 ? `url(#${id}-cell-${cell.index})` : undefined">
      <circle v-if="cell.shape==='circle'" :cx="cell.center[0]" :cy="cell.center[1]" :r="cell.radius" :fill="cell.color" />
      <rect v-else :x="cell.center[0]-cell.radius" :y="cell.center[1]-cell.radius"
        :width="cell.radius*2" :height="cell.radius*2" :fill="cell.color" />
    </g>
  </svg>
</template>
