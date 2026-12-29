<script setup lang="ts">
import{computed,useId}from'vue';import{infuseGeometry,type InfuseData}from'./infuse';
const props=defineProps<{data:InfuseData}>();
const clipId='infuse-grid-'+useId();
const result=computed(()=>{try{return{g:infuseGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
const viewport=computed(()=>{const[x,y,width,height]=(result.value.g?.viewBox??'0 0 1 1').split(' ').map(Number);return{x,y,width,height};});
</script>
<template>
 <p v-if="result.error" role="status">{{result.error}}</p>
 <svg v-else :viewBox="result.g!.viewBox" role="img" aria-label="INFUSE feature ranking glyph">
  <rect v-bind="viewport" fill="white"/>
  <defs v-if="data.kind==='matrix'"><clipPath :id="clipId"><rect v-bind="result.g!.matrixClip"/></clipPath></defs>
  <circle v-if="data.kind==='inward'||data.kind==='outward'" :cx="data.center[0]" :cy="data.center[1]" :r="data.radius" :fill="data.featureColor" :fill-opacity="data.featureOpacity" data-infuse-category/>
  <path v-if="(data.kind==='inward'||data.kind==='outward') && result.g!.folds.some(f=>f.path)" :d="result.g!.folds.map(f=>f.path).join(' ')" :fill="data.barColor" data-infuse-bar/>
  <g v-for="f in result.g!.drawOrder" :key="f.index" :data-infuse-fold="f.index" :clip-path="data.kind==='matrix'?`url(#${clipId})`:undefined">
   <title>{{f.model}} · Fold {{f.fold+1}} · {{f.importance===null?'Not selected':`Relative rank strength ${f.importance}`}}</title>
   <rect v-if="data.kind==='matrix'" :x="f.x" :y="f.y" :width="data.cell[0]" :height="data.cell[1]" :fill="f.fill" :stroke="f.grid" :stroke-width="data.gridWidth"/>
   <line v-else-if="data.kind==='starburst' && f.importance!==null" :x1="data.center[0]" :y1="data.center[1]" :x2="f.end.x" :y2="f.end.y" :stroke="data.barColor" :stroke-width="data.spokeWidth" stroke-linecap="square" data-infuse-bar/>
   <path v-else-if="f.path && data.kind!=='starburst'" :d="f.path" fill="transparent"/>
  </g>
  <circle v-if="data.kind==='inward'||data.kind==='outward'" :cx="data.center[0]" :cy="data.center[1]" :r="data.radius" fill="none" :stroke="data.outlineColor" :stroke-width="data.outlineWidth"/>
 </svg>
</template>
