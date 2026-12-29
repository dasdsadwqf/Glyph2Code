<script setup lang="ts">
import { computed } from 'vue';
import { flowTriangle, projectTangramPair, splitTriangle, tangramRatio, type TangramData } from './tangram';

const props = defineProps<{ values: TangramData }>();
const pair = computed(() => 'sides' in props.values
  ? projectTangramPair(props.values.sides,props.values.mode === 'flow' ? 'area' : 'average') : []);
const engagement = computed(() => props.values.figure === 3
  ? [['#c6d9f1','#376092'],['#fcd5b5','#e46c0a']] : [['#a6cee3','#1f78b4'],['#fdbf6f','#ff7f00']]);
const ratioLength = computed(() => props.values.mode === 'ratio' ? tangramRatio(props.values.ratio,props.values.mapping) : 0);
const durationHeight = computed(() => props.values.mode === 'duration'
  ? 40*Math.max(0,Number(props.values.duration) || 0) : 0);
const heightBound = computed(() => Math.max(44,durationHeight.value/2+4));
</script>

<template>
  <svg :viewBox="`-44 ${-heightBound} 88 ${2*heightBound}`" role="img" aria-label="Tangram museum visitor flow glyph">
    <template v-if="values.mode === 'ratio'">
      <polygon :points="splitTriangle(74,74*values.aspect,false)" fill="#4f81bd" data-tangram-outer />
      <polygon :points="splitTriangle(74*ratioLength,74*values.aspect*ratioLength,false)"
        fill="#b9cde5" data-tangram-inner />
    </template>
    <template v-else-if="values.mode === 'engagement'">
      <g v-for="(side,index) in pair" :key="index" :data-tangram-side="index">
        <polygon :points="splitTriangle(side.outer*1.85,side.outer*1.85,index === 0)"
          :fill="engagement[index][0]" data-tangram-outer />
        <polygon :points="splitTriangle(side.inner*1.85,side.inner*1.85,index === 0)"
          :fill="engagement[index][1]" data-tangram-inner />
      </g>
    </template>
    <g v-else-if="values.mode === 'flow'" :transform="`rotate(${values.angle})`" data-tangram-flow>
      <g v-for="(side,index) in pair" :key="index" :data-tangram-side="index">
        <polygon :points="flowTriangle(side.outer*1.3,index === 1)" fill="#b3de69" data-tangram-outer />
        <polygon :points="flowTriangle(side.inner*1.3,index === 1)" fill="#bc80bd" data-tangram-inner />
      </g>
    </g>
    <template v-else-if="values.mode === 'duration'">
      <rect x="-20" :y="-durationHeight/2" width="40" :height="durationHeight" fill="#31859c" data-tangram-outer />
      <polygon v-for="(part,index) in values.guides" :key="index"
        :points="splitTriangle(40*part.width,durationHeight*part.share,index === 0)"
        :fill="index === 0 ? '#93cddd' : '#dbeef4'" :data-tangram-guide="index" />
    </template>
  </svg>
</template>
