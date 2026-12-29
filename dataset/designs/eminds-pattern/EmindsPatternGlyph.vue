<script setup lang="ts">
import{computed}from'vue';import{emindsGeometry,type EmindsData}from'./eminds-pattern';const props=defineProps<{data:EmindsData}>();const result=computed(()=>{try{return{g:emindsGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template>
 <p v-if="result.error" role="status">{{result.error}}</p>
 <svg v-else-if="result.g" :viewBox="result.g.viewBox.join(' ')" role="img" aria-label="EMINDS phase pattern node glyph" :data-status="result.g.status">
  <rect :x="result.g.viewBox[0]" :y="result.g.viewBox[1]" :width="result.g.viewBox[2]" :height="result.g.viewBox[3]" :fill="data.style.background"/>
  <rect :x="result.g.panel[0]" :y="result.g.panel[1]" :width="result.g.panel[2]" :height="result.g.panel[3]" :fill="data.style.panelBackground" :stroke="data.style.outline?data.style.stroke:'none'" :stroke-width="data.style.strokeWidth" data-node-panel/>
  <g v-for="c in result.g.cells" :key="c.id" :data-pattern="c.patternId" :data-stage="c.stage">
   <rect :x="c.x" :y="c.y" :width="c.width" :height="c.height" :fill="c.fill" data-stage-cell/>
   <text v-if="c.unknown" :x="c.x+c.width/2" :y="c.y+c.height/2+Math.min(data.style.stateSize,c.height*.8,c.width)*.3" text-anchor="middle" font-family="Arial" :font-size="Math.min(data.style.stateSize,c.height*.8,c.width)" :fill="data.style.background">?</text>
  </g>
  <rect v-for="o in result.g.outlines" :key="o.id" :x="o.x" :y="o.y" :width="o.width" :height="o.height"
    fill="none" :stroke="o.stroke" :stroke-width="o.strokeWidth" :data-empty-slot-outline="o.id"/>
  <line v-for="(b,i) in result.g.bookends" :key="i" :x1="b.x" :y1="b.y" :x2="b.x+b.width" :y2="b.y" :stroke="b.color" :stroke-width="data.style.bookendWidth" data-node-bookend/>
  <rect v-for="h in result.g.highlights" :key="h.id" :x="h.x" :y="h.y" :width="h.width" :height="h.height" fill="none" :stroke="data.style.highlight" :stroke-width="data.style.highlightWidth" data-pattern-highlight/>
  <text v-if="result.g.marker" :x="result.g.markerPosition[0]" :y="result.g.markerPosition[1]" text-anchor="middle" font-family="Arial" :font-size="data.style.stateSize" :fill="data.style.unknown">{{result.g.marker}}</text>
 </svg>
</template>
