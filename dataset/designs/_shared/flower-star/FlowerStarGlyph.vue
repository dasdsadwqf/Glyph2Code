<script setup lang="ts">
import { computed } from 'vue';
import { flowerStarAxes,flowerPetalTransform,flowerPetalPath,type FlowerStarData } from '../flowerStar';
const props=defineProps<{data:FlowerStarData}>();
const axes=computed(()=>flowerStarAxes(props.data));
</script>
<template>
 <svg :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="Flower and star attribute glyph">
  <rect :width="data.frame[0]" :height="data.frame[1]" fill="white" />
  <polygon v-if="data.kind==='star'" :points="axes.map(a=>`${a.point.x},${a.point.y}`).join(' ')" :fill="data.color" data-study-star />
  <line v-for="(axis,i) in axes" :key="i" :x1="data.center[0]" :y1="data.center[1]" :x2="axis.end.x" :y2="axis.end.y" stroke="#c7c7c7" :stroke-width="data.axisWidth" :data-study-axis="i" />
  <g v-if="data.kind==='flower'" :transform="`translate(${data.center.join(' ')}) scale(${data.radii.join(' ')})`">
   <path v-for="(axis,i) in axes" v-show="axis.value>0" :key="i" :d="flowerPetalPath" :transform="flowerPetalTransform(axis)" :fill="data.color" :data-study-petal="i" />
  </g>
  <text v-for="(axis,i) in axes" :key="`label${i}`" :x="data.labels[i]?.[0]??axis.end.x" :y="data.labels[i]?.[1]??axis.end.y" :font-size="data.labels[i]?.[2]??16" text-anchor="middle" font-family="Arial,sans-serif" fill="#222">{{ String.fromCharCode(65+i) }}</text>
 </svg>
</template>
