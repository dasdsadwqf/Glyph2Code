<script setup lang="ts">
import{computed}from'vue';import{dfseerGeometry,type DFSeerData}from'../dfseer';
const props=defineProps<{data:DFSeerData}>();
const result=computed(()=>{try{return{g:dfseerGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
const box=computed(()=>{const [x,y,width,height]=(result.value.g?.viewBox??'0 0 1 1').split(' ').map(Number);return{x,y,width,height};});
</script>
<template>
 <p v-if="result.error" role="status">{{result.error}}</p>
 <svg v-else :viewBox="result.g!.viewBox" role="img" aria-label="DFSeer model performance glyph">
  <rect v-bind="box" fill="white"/>
  <g v-if="result.g!.kind==='circle' && data.kind==='circle'" stroke="#d7d9d9" :stroke-width="data.strokeWidth">
   <g v-for="s in result.g!.sectors" :key="s.id" :data-df-model="s.id"><path :d="s.outer" :fill="s.fill" data-df-accuracy/><path :d="s.band" :fill="s.varianceFill" data-df-variance/></g>
   <path :d="result.g!.density" :fill="data.density.color" stroke="none" data-df-density/>
  </g>
  <g v-else-if="result.g!.kind==='bars' && data.kind==='bars'" stroke="#d7d9d9" :stroke-width="data.strokeWidth">
   <rect v-for="s in result.g!.bars" :key="s.id" v-bind="s" :data-df-model="s.id" data-df-accuracy/>
   <rect v-for="s in result.g!.variances" :key="'v'+s.id" v-bind="s" :data-df-model="s.id" data-df-variance/>
   <path :d="result.g!.density" :fill="data.density.color" stroke="none" data-df-density/>
  </g>
  <template v-else-if="result.g!.kind==='star' && data.kind==='star'">
   <line v-for="(a,i) in result.g!.star.axes" :key="i" :x1="data.center[0]" :y1="data.center[1]" :x2="a.end.x" :y2="a.end.y" stroke="#d7d9d9" :stroke-width="data.strokeWidth"/>
   <polygon :points="result.g!.star.points" fill="none" stroke="#999" :stroke-width="data.strokeWidth" data-df-contour/>
   <circle v-for="(a,i) in result.g!.star.axes" :key="'p'+i" :cx="a.point.x" :cy="a.point.y" :r="data.markerRadius" fill="#fac6a8" :data-df-model="data.models[i].id" data-df-accuracy/>
  </template>
 </svg>
</template>
