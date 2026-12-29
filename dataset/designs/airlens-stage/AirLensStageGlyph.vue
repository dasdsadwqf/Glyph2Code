<script setup lang="ts">
import{computed}from'vue';import{airLensStageGeometry,type AirLensStageData}from'./airlens-stage';
const props=defineProps<{data:AirLensStageData}>();const result=computed(()=>{try{return{g:airLensStageGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});const shortDate=(s:string)=>s.split('-').map(Number).join('-');
</script>
<template>
 <p v-if="result.error" role="status">{{result.error}}</p>
 <svg v-else :viewBox="result.g!.viewBox" role="img" aria-label="AirLens phase card glyph">
  <rect :x="data.cardBox[0]" :y="data.cardBox[1]" :width="data.cardBox[2]" :height="data.cardBox[3]" fill="white" stroke="#777" :stroke-width="data.strokeWidth"/>
  <rect :x="data.headerBox[0]" :y="data.headerBox[1]" :width="data.headerBox[2]" :height="data.headerBox[3]" fill="white" stroke="#aaa" :stroke-width="data.strokeWidth*.6"/>
  <rect v-bind="result.g!.range" fill="#6baed6" fill-opacity=".32" stroke="#6baed6" :stroke-width="data.strokeWidth*.65" data-stage-range/>
  <g font-family="Arial,sans-serif" :font-size="data.fontSize" fill="#444"><text :x="data.headerBox[0]+data.fontSize*.35" :y="data.headerBox[1]+data.headerBox[3]*.75">{{shortDate(data.startDate)}}</text><text :x="data.headerBox[0]+data.headerBox[2]*.48" :y="data.headerBox[1]+data.headerBox[3]*.75" text-anchor="middle" data-stage-days>{{result.g!.days}} days</text><text :x="data.headerBox[0]+data.headerBox[2]-data.fontSize*.3" :y="data.headerBox[1]+data.headerBox[3]*.75" text-anchor="end">{{shortDate(data.endDate)}}</text></g>
  <rect v-for="(r,i) in result.g!.distribution" :key="i" :x="r.x" :y="r.y" :width="r.width" :height="r.height" :fill="r.fill" :data-stage-distribution="r.category"/>
  <g v-for="(g,gi) in result.g!.groups" :key="gi" :data-stage-group="gi" :data-stage-mode="g.mode">
   <rect :x="data.groups[gi]!.cityBox[0]" :y="data.groups[gi]!.cityBox[1]" :width="data.groups[gi]!.cityBox[2]" :height="data.groups[gi]!.cityBox[3]" fill="white" stroke="#ccc" :stroke-width="data.strokeWidth"/>
   <circle v-for="(c,i) in g.city" :key="i" :cx="c.x" :cy="c.y" :r="c.radius" :fill="c.color" :data-stage-city="i"/>
   <path v-for="(link,i) in g.links" :key="i" :d="link" fill="none" stroke="#73b9d9" :stroke-width="data.strokeWidth*.9" stroke-opacity=".85" :data-stage-link="i"/>
   <g v-if="g.mode==='sequence'" :opacity="data.sequenceOpacity??1"><rect v-for="(r,i) in g.cells" :key="i" :x="r.x" :y="r.y" :width="r.width" :height="r.height" :fill="r.fill" :data-stage-sequence="r.city" :data-stage-time="r.time"/></g>
   <g v-else>
    <g :opacity="data.endOpacity"><rect v-for="(r,i) in g.start" :key="'s'+i" :x="r.x" :y="r.y" :width="r.width" :height="r.height" :fill="r.fill" :data-stage-start="r.category"/><rect v-for="(r,i) in g.end" :key="'e'+i" :x="r.x" :y="r.y" :width="r.width" :height="r.height" :fill="r.fill" :data-stage-end="r.category"/></g>
    <g :opacity="data.plotOpacity"><rect v-for="(r,i) in g.nodes" :key="r.path.join('.')" :x="r.x" :y="r.y" :width="r.width" :height="r.height" :fill="r.fill" :data-stage-event="r.path.join('.')" :data-stage-weight="r.weight"/></g>
   </g>
  </g>
 </svg>
</template>
