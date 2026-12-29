<script setup lang="ts">
import{computed}from'vue';import{metricsGeometry,type MetricsData}from'./metricsvis';
const props=defineProps<{data:MetricsData}>();const result=computed(()=>{try{return{g:metricsGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
const pts=(p:{x:number;y:number}[])=>p.map(p=>`${p.x},${p.y}`).join(' ');
</script>
<template>
 <svg v-if="result.g" :viewBox="result.g.viewBox.join(' ')" :data-empty-group="result.g.emptyGroup" role="img" aria-label="MetricsVis group contribution glyph">
  <circle v-if="data.mode==='dandelion'&&data.backgroundRadius>0" :cx="result.g.backgroundCenter[0]" :cy="result.g.backgroundCenter[1]" :r="data.backgroundRadius" :fill="data.background" data-metrics-background/>
  <polygon v-for="(c,i) in result.g.context" :key="'context'+i" :points="pts(c.points)" :fill="c.color" data-metrics-context/>
  <template v-if="data.mode==='dandelion'">
   <line v-for="(p,i) in result.g.points" :key="i" :x1="data.center[0]" :y1="data.center[1]" :x2="p.x" :y2="p.y" :stroke="data.lineColor" :stroke-width="data.lineWidth" data-metrics-axis/>
   <g v-for="(tip,i) in result.g.tips" :key="'tip'+i" data-metrics-tip><path :d="tip.halves[0]" :fill="data.color"/><path :d="tip.halves[1]" :fill="data.lightColor"/></g>
  </template>
  <template v-else>
   <path v-for="(ring,i) in result.g.rings" :key="i" :d="ring.path" :fill="ring.color" fill-rule="evenodd" :stroke="data.border" :stroke-width="data.borderWidth" stroke-linejoin="round" :data-metrics-band="i"/>
   <polygon :points="pts(result.g.corePoints)" :fill="data.coreColor??data.color" :stroke="data.coreBorder" :stroke-width="data.coreWidth" stroke-linejoin="round" data-metrics-core/>
   <polygon v-for="i in data.highlightBoundaries??[]" :key="'highlight'+i" :points="pts(result.g.rings[i]?.points??[])" fill="none" stroke="#000000" :stroke-width="data.coreWidth" data-metrics-highlight/>
   <text :x="data.center[0]" :y="data.center[1]" text-anchor="middle" :font-family="data.fontFamily" :font-size="data.centerFontSize" font-weight="bold" fill="#ffffff" data-metrics-group>{{data.inputKind==='counts'?data.record?.groupID:data.groupID}}</text>
  </template>
  <g :fill="data.labelColor" :font-family="data.fontFamily" data-metrics-labels><text v-for="(label,i) in data.labels" :key="i" :x="label.position[0]" :y="label.position[1]" :text-anchor="label.align" :font-size="label.fontSize"><tspan v-for="(line,j) in label.lines" :key="j" :x="label.position[0]" :dy="j?label.lineHeight:0">{{line}}</tspan></text></g>
 </svg>
 <p v-else role="status">{{result.error}}</p>
</template>
