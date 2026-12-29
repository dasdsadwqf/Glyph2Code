<script setup lang="ts">
import {computed,useId} from 'vue';
import {innovationNodeGeometry,type InnovationNodeData} from './innovation-node';
const props=defineProps<{data:InnovationNodeData}>(),filterId='innovation-node-'+useId();
const result=computed(()=>{try{return {g:innovationNodeGeometry(props.data),error:''};}catch(e){return {g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template>
  <p v-if="result.error" role="status">{{result.error}}</p>
  <svg v-else :viewBox="result.g!.viewBox.join(' ')" role="img" aria-label="InnovationInsights paper set glyph" :data-innovation-status="result.g!.status" :data-citation-state="result.g!.citations">
    <defs v-if="data.softness"><filter :id="filterId" filterUnits="userSpaceOnUse" :x="result.g!.viewBox[0]" :y="result.g!.viewBox[1]" :width="result.g!.viewBox[2]" :height="result.g!.viewBox[3]" color-interpolation-filters="sRGB"><feGaussianBlur :stdDeviation="data.softness"/></filter></defs>
    <g :filter="data.softness?`url(#${filterId})`:undefined">
      <rect v-if="data.tile" :x="data.tile[0]" :y="data.tile[1]" :width="data.tile[2]" :height="data.tile[3]" :rx="data.tile[4]" :fill="data.colors.tile" data-innovation-container/>
      <circle v-if="!result.g!.empty&&result.g!.radius!==null&&result.g!.citations==='positive'" :cx="data.center[0]" :cy="data.center[1]" :r="result.g!.radius" :fill="data.colors.fill" :fill-opacity="result.g!.opacity!" :stroke="data.colors.border" :stroke-width="data.borderWidth" data-innovation-circle/>
      <circle v-if="!result.g!.empty&&result.g!.radius!==null&&result.g!.citations==='zero'" :cx="data.center[0]" :cy="data.center[1]" :r="result.g!.radius" :fill="data.colors.border" :stroke="data.colors.zero" :stroke-width="data.zeroWidth" :stroke-dasharray="data.zeroDash.join(' ')" :transform="`rotate(${data.zeroRotation} ${data.center[0]} ${data.center[1]})`" data-innovation-zero/>
      <template v-if="result.g!.status==='unknown'"><circle :cx="data.center[0]" :cy="data.center[1]" :r="result.g!.radius??data.unknownRadius" fill="none" :stroke="data.colors.unknown" :stroke-width="data.zeroWidth" stroke-dasharray="1 2" data-innovation-unknown/><text :x="data.center[0]" :y="data.center[1]" text-anchor="middle" dominant-baseline="central" font-family="Arial,sans-serif" :font-size="data.unknownRadius*1.3" :fill="data.colors.unknown">?</text></template>
      <text v-if="result.g!.empty" :x="data.center[0]" :y="data.center[1]" text-anchor="middle" dominant-baseline="central" font-family="Arial,sans-serif" :font-size="data.unknownRadius*1.5" :fill="data.colors.unknown" data-innovation-empty>∅</text>
    </g>
  </svg>
</template>
