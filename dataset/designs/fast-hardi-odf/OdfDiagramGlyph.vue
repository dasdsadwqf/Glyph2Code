<script setup lang="ts">
import { jointPoint } from '../_shared/mcdaRotation';
import { odfLobe, type OdfDiagramData } from './odfDiagram';

defineProps<{data:OdfDiagramData}>();
const point = (angle:number,length:number) => jointPoint(angle,length,[0,0]);
</script>

<template>
  <svg :viewBox="data.view.join(' ')" preserveAspectRatio="none" role="img" aria-label="HARDI ODF workflow glyph">
    <g v-if="data.axesRadius>0" stroke="#030505" stroke-width=".74">
      <line v-for="i in 6" :key="i" :x1="-data.axesRadius" :x2="data.axesRadius" :transform="'rotate('+i*30+')'" />
    </g>
    <g v-for="(model,i) in data.models" :key="i" fill="none" :stroke="model.color" :stroke-width="data.stage===4?.74:1.1">
      <path v-for="(lobe,j) in model.lobes" :key="j" :d="odfLobe(lobe)" :data-lobe="i+'-'+j" :transform="'rotate('+lobe.angle+')'" />
    </g>
    <circle v-for="([angle,length],i) in data.points" :key="i" :cx="point(angle,length)[0]" :cy="point(angle,length)[1]"
      r=".87" fill="#ec008c" stroke="#030505" stroke-width=".37" :data-odf-point="i" />
    <line v-for="(item,i) in data.residuals" :key="i" :x1="point(item.angle,item.near)[0]" :y1="point(item.angle,item.near)[1]"
      :x2="point(item.angle,item.far)[0]" :y2="point(item.angle,item.far)[1]" :data-residual="i" stroke="#ed2124" stroke-width="1.85" />
  </svg>
</template>
