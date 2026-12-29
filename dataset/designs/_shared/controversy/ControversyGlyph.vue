<script setup lang="ts">
import {computed,useId} from 'vue';import {polar} from '../smartadp';import {controversyGeometry,type ControversyData} from './controversy';
const props=defineProps<{data:ControversyData}>();const uid=useId().replace(/[^a-zA-Z0-9_-]/g,'');
const model=computed(()=>{try{return controversyGeometry(props.data)}catch{return null}});
</script>
<template>
 <svg v-if="model" :viewBox="model.viewBox.join(' ')" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Comment controversy glyph">
  <rect :x="model.viewBox[0]" :y="model.viewBox[1]" :width="model.viewBox[2]" :height="model.viewBox[3]" fill="white"/>
  <template v-if="model.mode==='divergence'&&data.mode==='divergence'">
   <defs><clipPath :id="uid+'-inner'"><circle :cx="data.center[0]" :cy="data.center[1]" :r="model.innerRadius"/></clipPath></defs>
   <g :clip-path="`url(#${uid}-inner)`"><circle :cx="data.center[0]" :cy="data.center[1]" :r="model.innerRadius" fill="#aede6c"/>
    <rect :x="data.center[0]-model.innerRadius" :y="data.center[1]-model.innerRadius" :width="model.negativeWidth" :height="2*model.innerRadius" fill="#ffb261" data-negative/>
    <line :x1="model.dividerX" :x2="model.dividerX" :y1="data.center[1]-model.innerRadius" :y2="data.center[1]+model.innerRadius" stroke="white" stroke-width="1.2"/>
    <text v-for="(w,i) in model.words" :key="i" :x="w.x" :y="w.y" :font-size="w.fontSize" :font-family="data.fontFamily??'Arial,sans-serif'" text-anchor="middle" dominant-baseline="central" fill="black" data-keyword>{{w.text}}</text>
   </g>
   <path v-for="s in model.ratings" :key="s.rating" :d="s.path" :fill="s.color" :stroke="s.color" stroke-width=".15" data-rating/>
   <g v-if="data.selected" fill="none" stroke="black" stroke-width="1.5"><circle :cx="data.center[0]" :cy="data.center[1]" :r="data.radius+1.5" stroke-width="2"/><circle :cx="data.center[0]" :cy="data.center[1]" :r="model.innerRadius+.4"/><circle :cx="data.center[0]" :cy="data.center[1]" :r="data.radius-data.ringWidth-.7"/>
    <line v-for="s in model.ratings" :key="s.rating" :x1="polar(...data.center,data.radius-data.ringWidth-1,s.start).x" :y1="polar(...data.center,data.radius-data.ringWidth-1,s.start).y" :x2="polar(...data.center,data.radius+1.5,s.start).x" :y2="polar(...data.center,data.radius+1.5,s.start).y"/>
   </g>
  </template>
  <template v-if="model.mode==='burst'&&data.mode==='burst'">
   <defs><path v-for="n in model.nodes" :id="uid+'-'+n.id" :key="n.id" :d="n.labelArc"/></defs>
   <template v-for="(n,i) in model.nodes" :key="n.id">
    <circle v-if="i===0" :cx="data.center[0]" :cy="data.center[1]" :r="n.outer" :fill="n.color" stroke="white" stroke-width="1" data-aspect/>
    <path v-else :d="n.arc" fill="none" :stroke="n.color" :stroke-width="Math.max(0,n.outer-n.inner-1)" stroke-linecap="round" data-aspect/>
    <text :font-size="n.fontSize" :font-family="data.fontFamily??'Arial,sans-serif'" fill="black" text-anchor="middle"><textPath :href="'#'+uid+'-'+n.id" startOffset="50%">{{n.label}}</textPath></text>
   </template>
  </template>
 </svg>
 <p v-else role="status">Check scores, word weights and hierarchy.</p>
</template>
