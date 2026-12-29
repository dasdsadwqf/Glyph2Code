<script setup lang="ts">
import {computed,useId} from 'vue';
import {trafficGeometry,type TrafficJamData} from './traffic-jam';
const props=defineProps<{data:TrafficJamData}>();const id='traffic-'+useId().replace(/[^a-zA-Z0-9_-]/g,'');
const result=computed(()=>{try{return {model:trafficGeometry(props.data),error:''};}catch(e){return {model:undefined,error:String(e)};}});
const model=computed(()=>result.value.model);
</script>
<template>
 <svg v-if="model?.visible" :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="Traffic congestion propagation glyph">
  <rect :width="data.frame[0]" :height="data.frame[1]" fill="white" />
  <defs>
   <linearGradient :id="id+'-right'"><stop offset="0" stop-color="#d9d9d9" /><stop offset="1" stop-color="#333333" /></linearGradient>
   <linearGradient :id="id+'-bottom'" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#dedede" /><stop offset="1" stop-color="#333333" /></linearGradient>
   <linearGradient v-for="(edge,i) in model.edges" :id="`${id}-edge-${i}`" :key="i" gradientUnits="userSpaceOnUse" :x1="edge.a[0]" :y1="edge.a[1]" :x2="edge.b[0]" :y2="edge.b[1]"><stop offset="0" :stop-color="edge.startColor" /><stop offset="1" :stop-color="edge.endColor" /></linearGradient>
  </defs>
  <g :transform="`translate(${data.panel[0]} ${data.panel[1]})`">
   <rect :width="data.panel[2]" :height="data.panel[3]" rx="3" :fill="model.background" stroke="#d8d8d8" stroke-width="1" />
   <path :d="`M${data.panel[2]} 0 L${data.panel[2]-4} 4 V${data.panel[3]-4} L${data.panel[2]} ${data.panel[3]}Z`" :fill="`url(#${id}-right)`" />
   <path :d="`M0 ${data.panel[3]} L4 ${data.panel[3]-4} H${data.panel[2]-4} L${data.panel[2]} ${data.panel[3]}Z`" :fill="`url(#${id}-bottom)`" />
   <rect v-if="data.pinned" :x="data.panel[2]-12" y="3" width="7" height="7" fill="#ffb400" stroke="#888" stroke-width=".5" data-traffic-pin />
  </g>
  <line v-for="(edge,i) in model.edges" :key="i" :x1="edge.a[0]" :y1="edge.a[1]" :x2="edge.b[0]" :y2="edge.b[1]" :stroke="`url(#${id}-edge-${i})`" :stroke-width="data.lineWidth" stroke-linecap="round" data-traffic-link />
  <polygon v-for="(head,i) in model.heads" :key="i" :points="head.points" :fill="head.fill" data-traffic-end />
  <text :x="data.headerPosition[0]" :y="data.headerPosition[1]" :font-size="data.fontSize" font-family="Arial,sans-serif" font-weight="700" fill="#222222" data-traffic-header>{{ model.header }}</text>
 </svg>
 <p v-else-if="result.error" role="status">Check state, dates, nodes and duration.</p>
</template>
