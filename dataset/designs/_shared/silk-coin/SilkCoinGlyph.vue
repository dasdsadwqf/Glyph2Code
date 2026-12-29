<script setup lang="ts">
import {computed,useId} from 'vue';import {silkCoinGeometry,type SilkCoinData} from './silk-coin';
const props=defineProps<{data:SilkCoinData}>();const uid=useId().replace(/[^a-zA-Z0-9_-]/g,'');const model=computed(()=>{try{return silkCoinGeometry(props.data)}catch{return null}});
</script>
<template>
 <svg v-if="model" :viewBox="model.viewBox.join(' ')" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="SilkViser transaction glyph">
  <rect :x="model.viewBox[0]" :y="model.viewBox[1]" :width="model.viewBox[2]" :height="model.viewBox[3]" fill="white"/>
  <template v-if="model.mode==='coin'">
   <path :d="model.leftPath" :fill="model.blue" data-tx-inputs/><path :d="model.rightPath" :fill="model.blue" data-tx-outputs/>
   <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.radius" fill="none" :stroke="model.outline" :stroke-width="model.lineWidth"/>
   <circle :cx="data.center[0]" :cy="data.center[1]" :r="model.bodyRadius" :fill="model.bodyColor" :stroke="model.outline" :stroke-width="model.lineWidth" data-tx-fee/>
   <line :x1="data.center[0]" :x2="data.center[0]" :y1="data.center[1]-model.bodyRadius" :y2="data.center[1]+model.bodyRadius" :stroke="model.outline" :stroke-width="model.lineWidth" opacity=".28"/>
   <text :x="data.center[0]-model.textOffset" :y="model.textBaseline" :font-size="model.textSize" font-family="Times New Roman,serif" text-anchor="middle" :fill="model.textColor" :opacity="model.textOpacity">T</text><text :x="data.center[0]+model.textOffset" :y="model.textBaseline" :font-size="model.textSize" font-family="Times New Roman,serif" text-anchor="middle" :fill="model.textColor" :opacity="model.textOpacity">X</text>
   <rect :x="model.eyeCenter[0]-model.eyeSide/2" :y="model.eyeCenter[1]-model.eyeSide/2" :width="model.eyeSide" :height="model.eyeSide" fill="white" :stroke="model.eyeInk" :stroke-width="model.eyeStroke" data-tx-bytes/>
  </template>
  <path v-for="(s,i) in model.mode==='rose'?model.sectors:[]" :key="'rose'+i" :d="s.path" :fill="s.color" data-tx-sector/>
  <template v-if="model.mode==='flower'">
   <defs><clipPath v-for="(p,i) in model.petals" :id="uid+'-petal'+i" :key="i"><circle :cx="data.center[0]" :cy="data.center[1]" :r="p.fillRadius"/></clipPath></defs>
   <template v-for="(p,i) in model.petals" :key="i"><path :d="p.path" :fill="p.color" :clip-path="`url(#${uid}-petal${i})`" data-tx-petal/><path :d="p.path" fill="none" :stroke="model.outlineColor" :stroke-width="model.lineWidth" stroke-linejoin="round"/></template>
   <circle :cx="model.rootCenter[0]" :cy="model.rootCenter[1]" :r="model.centerRadius" :fill="model.centerColor"/>
  </template>
  <template v-if="model.mode==='circular'">
   <path :d="model.leftRing" :fill="model.ringColors[0]" data-tx-ring/><path :d="model.rightRing" :fill="model.ringColors[1]" data-tx-ring/>
   <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.radius" fill="none" :stroke="model.outline" :stroke-width="model.lineWidth"/>
   <circle :cx="data.center[0]" :cy="data.center[1]" :r="model.bodyRadius" :fill="model.bodyColor" :stroke="model.outline" :stroke-width="model.lineWidth"/>
   <path :d="model.leftInner" :fill="model.innerColors[0]" data-tx-half/><path :d="model.rightInner" :fill="model.innerColors[1]" data-tx-half/>
   <line :x1="data.center[0]" :x2="data.center[0]" :y1="data.center[1]-model.bodyRadius" :y2="data.center[1]+model.bodyRadius" :stroke="model.outline" :stroke-width="model.lineWidth"/>
   <circle :cx="data.center[0]" :cy="data.center[1]" :r="model.holeRadius" fill="white"/>
  </template>
 </svg>
 <p v-else role="status">Check transaction data, four channel values and layout.</p>
</template>
