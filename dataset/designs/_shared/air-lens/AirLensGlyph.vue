<script setup lang="ts">
import{computed}from'vue';import{airLensClusterGeometry,airLensCityGeometry,type AirLensClusterData,type AirLensCityData}from'../airlens';
const props=defineProps<{data:AirLensClusterData|AirLensCityData}>();const result=computed(()=>{try{return'pollutants'in props.data?{cluster:airLensClusterGeometry(props.data),city:null,error:''}:{cluster:null,city:airLensCityGeometry(props.data),error:''};}catch(e){return{cluster:null,city:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template>
 <p v-if="result.error" role="status">{{result.error}}</p>
 <svg v-else :viewBox="(result.cluster??result.city)!.viewBox" role="img" aria-label="AirLens multilayer air quality glyph">
  <template v-if="result.cluster&&'pollutants'in data">
   <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.radius" fill="#f7f7f7"/>
   <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.radius+data.ringWidth/2" fill="none" stroke="#ededed" :stroke-width="data.ringWidth"/>
   <circle v-if="result.cluster.highlightWidth>0" :cx="data.center[0]" :cy="data.center[1]" :r="result.cluster.highlightInnerRadius+result.cluster.highlightWidth/2" fill="none" :stroke="result.cluster.color" :stroke-width="result.cluster.highlightWidth" data-airlens-size/>
   <circle v-for="n in 5" :key="n" :cx="data.center[0]" :cy="data.center[1]" :r="data.radius*n/5" fill="none" stroke="#cdcdcd" :stroke-width="data.strokeWidth"/>
   <line v-for="(a,i) in result.cluster.axes" :key="i" :x1="data.center[0]" :y1="data.center[1]" :x2="a.end.x" :y2="a.end.y" stroke="white" :stroke-width="data.strokeWidth*1.4"/>
   <path :d="result.cluster.shape" :fill="result.cluster.color" :opacity="data.areaOpacity" data-airlens-mean/>
   <line v-for="(a,i) in result.cluster.maxima" :key="i" :x1="a.x1" :y1="a.y1" :x2="a.x2" :y2="a.y2" :stroke="a.color" :stroke-width="data.strokeWidth*1.9" :data-airlens-max="i"/>
   <path v-for="(a,i) in result.cluster.arcs" :key="i" :d="a.path" :fill="a.color" :stroke="a.abnormal?'#333':'none'" :stroke-width="data.strokeWidth*1.2" :data-airlens-sd="i"/>
   <text v-if="data.showLabels" v-for="(a,i) in result.cluster.axes" :key="i" :x="a.labelPoint.x" :y="a.labelPoint.y+data.labelFontSize*.3" :font-size="data.labelFontSize" font-family="Arial,sans-serif" :text-anchor="Math.abs(Math.cos(a.angle*Math.PI/180))<.3?'middle':Math.cos(a.angle*Math.PI/180)>0?'start':'end'">{{a.label}}</text>
   <g v-if="data.showMetrics"><line :x1="data.metricsBox[0]-data.strokeWidth*5" :y1="data.metricsBox[1]+data.metricsBox[3]" :x2="data.metricsBox[0]+data.metricsBox[2]" :y2="data.metricsBox[1]+data.metricsBox[3]" stroke="#bdbdbd" :stroke-width="data.strokeWidth"/><rect v-for="(r,i) in result.cluster.bars" :key="i" :x="r.x" :y="r.y" :width="r.width" :height="r.height" fill="#ccc" stroke="#555" :stroke-width="data.strokeWidth" :stroke-dasharray="r.dash" :data-airlens-metric="i"/></g>
  </template>
  <template v-else-if="result.city&&'cities'in data">
   <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.radius" fill="white" stroke="#bdbdbd" :stroke-width="data.strokeWidth"/>
   <path v-if="data.mode==='distribution'" v-for="(r,i) in result.city.temporal" :key="i" :d="r.path" :fill="r.color" stroke="#e7e7e7" :stroke-width="data.strokeWidth*.4" :data-airlens-time="i"/>
   <g v-for="(c,i) in result.city.cities" :key="i" :data-airlens-city="i"><circle v-if="!c.arcs.length" :cx="c.x" :cy="c.y" :r="c.radius" :fill="c.color"/><path v-for="(a,j) in c.arcs" :key="j" :d="a.path" :fill="a.color"/></g>
  </template>
 </svg>
</template>
