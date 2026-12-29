<script setup lang="ts">
import {computed} from 'vue';import {octopusRatingGeometry,type OctopusRatingData} from './octopus-rating';
const props=defineProps<{data:OctopusRatingData}>();const model=computed(()=>{try{return octopusRatingGeometry(props.data)}catch{return null}});
</script>
<template>
 <svg v-if="model" :viewBox="model.viewBox.join(' ')" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Octopus Map rating glyph">
  <rect :x="model.viewBox[0]" :y="model.viewBox[1]" :width="model.viewBox[2]" :height="model.viewBox[3]" fill="white"/>
  <g fill="none" stroke="#ebebeb" :stroke-width="data.gridWidth">
   <line v-for="(s,i) in model.spokes" :key="'s'+i" :x1="data.center[0]" :y1="data.center[1]" :x2="s.x" :y2="s.y"/>
   <circle v-for="r in model.rings" :key="r" :cx="data.center[0]" :cy="data.center[1]" :r="r"/>
  </g>
  <path v-for="(arm,i) in model.arms" :key="'a'+i" :d="arm.path" :fill="arm.color" :fill-opacity="arm.opacity" data-rating-arm/>
  <g v-for="(arm,i) in model.arms" :key="'dots'+i" fill="none" stroke="black" :stroke-width="data.dotWidth">
   <circle v-for="(p,j) in arm.dots" :key="j" :cx="p.x" :cy="p.y" :r="data.dotRadius" data-rating-dot/>
  </g>
  <path v-for="(path,i) in model.root" :key="'root'+i" :d="path" :fill="model.centerColor" data-rating-center/>
  <text v-for="(l,i) in model.labels" :key="'label'+i" :x="l.x" :y="l.y" :font-size="l.fontSize" font-family="Arial,Helvetica,sans-serif" fill="#4d4d4d" data-rating-label>{{l.text}}</text>
  <text v-for="t in model.ticks" :key="t.value" :x="t.x" :y="t.y" :font-size="data.tickSize" font-family="Arial,Helvetica,sans-serif" fill="black" text-anchor="middle">{{t.value}}</text>
 </svg>
 <p v-else role="status">Check six-axis ratings and layout data.</p>
</template>
