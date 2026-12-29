<script setup lang="ts">
import{computed,useId}from'vue';import{polar}from'../_shared/smartadp.ts';import{planningProductGeometry,type PlanningProductData}from'./planning-product';const props=defineProps<{data:PlanningProductData}>(),filterId='planning-product-'+useId();const result=computed(()=>{try{return{g:planningProductGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template><p v-if="result.error" role="status">{{result.error}}</p><svg v-else-if="result.g" :viewBox="result.g.viewBox.join(' ')" role="img" aria-label="PlanningVis product performance glyph" :data-status="result.g.status">
 <rect :x="result.g.viewBox[0]" :y="result.g.viewBox[1]" :width="result.g.viewBox[2]" :height="result.g.viewBox[3]" :fill="data.colors.background"/>
 <defs v-if="data.softness>0"><filter :id="filterId" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feGaussianBlur :stdDeviation="data.softness"/></filter></defs><g :filter="data.softness>0?`url(#${filterId})`:undefined">
 <path v-for="(a,i) in result.g.guides" :key="i" :d="a.path" :fill="result.g.sectors.find(s=>s.field===a.field)?.state==='not-applicable'?data.colors.special:'none'" :stroke="data.colors.outline" :stroke-width="data.layout.lineWidth" data-product-guide/>
 <g v-for="s in result.g.sectors" :key="s.field" :data-product-field="s.field"><title>{{s.field}} · {{s.state}} · {{s.value}} · Reference mean {{s.mean.value}} · Variance {{s.variance.value}} · Difference {{s.difference.value}}</title>
  <path v-if="s.path" :d="s.path" :fill="s.fill" data-product-performance/>
  <path v-if="s.mean.path" :d="s.mean.path" :fill="data.colors.mean" data-product-mean/>
  <path v-if="s.variance.path" :d="s.variance.path" :fill="s.fill" data-product-variance/>
  <line v-if="s.variance.line && s.variance.line.length>0" :x1="s.variance.line.start.x" :y1="s.variance.line.start.y" :x2="s.variance.line.end.x" :y2="s.variance.line.end.y" :stroke="data.colors.mean" :stroke-width="data.layout.meanWidth*2" data-product-variance-line/>
  <path v-if="s.difference.path" :d="s.difference.path" :fill="s.difference.hollow?'none':s.fill" :stroke="s.difference.hollow?data.colors.mean:'none'" :stroke-width="data.layout.lineWidth" :data-product-difference="s.difference.direction"/>
  <text v-if="s.state==='unknown'" :x="polar(...data.center,data.layout.performanceRadius*.5,s.centerAngle).x" :y="polar(...data.center,data.layout.performanceRadius*.5,s.centerAngle).y+data.layout.unknownSize*.3" text-anchor="middle" :font-size="data.layout.unknownSize" :fill="data.colors.unknown" font-family="Arial" data-product-unknown>?</text>
 </g>
 <polygon v-for="t in result.g.triangles" :key="t.field" :points="t.points.map(p=>`${p.x},${p.y}`).join(' ')" :fill="data.colors.special" data-product-previous-special/>
 <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.layout.centerRadius" :fill="data.colors.background"/>
 <text v-if="result.g.marker" :x="data.center[0]" :y="data.center[1]+data.layout.unknownSize*.3" :font-size="data.layout.unknownSize" text-anchor="middle" :fill="data.colors.mean" font-family="Arial" data-product-state>{{result.g.marker}}</text>
</g></svg></template>
