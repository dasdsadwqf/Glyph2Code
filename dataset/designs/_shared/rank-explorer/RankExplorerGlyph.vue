<script setup lang="ts">
import{computed,useId}from'vue';import{rankExplorerGeometry,type RankExplorerData}from'./rank-explorer';const props=defineProps<{data:RankExplorerData}>();const id=useId().replace(/[^a-zA-Z0-9_-]/g,'');const result=computed(()=>{try{return{g:rankExplorerGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
const groups=computed(()=>[-1,1].map((sign,i)=>{const bars=result.value.g?.bars.filter(b=>Math.sign(b.value)===sign)??[];return{key:i,bars,path:bars.map(b=>`M${b.x},${b.y}h${b.width}v${b.height}h${-b.width}Z`).join(''),origin:bars.length?Math.min(...bars.map(b=>b.x)):0};}));
</script>
<template>
 <p v-if="result.error" role="status">{{result.error}}</p>
 <svg v-else :viewBox="result.g!.viewBox" role="img" aria-label="RankExplorer rank change glyph" overflow="visible">
  <rect v-for="(s,i) in result.g!.segments" :key="'s'+i" v-bind="s" :data-rank-segment="i"/>
  <rect v-if="result.g!.outline" v-bind="result.g!.outline" fill="none" stroke="black" :stroke-width="data.mode==='flow'?data.strokeWidth:0"/>
  <rect v-if="result.g!.baseline" v-bind="result.g!.baseline"/>
  <defs v-if="data.mode==='changes' && data.stripePitch"><template v-for="g in groups" :key="g.key"><pattern :id="id+'-p'+g.key" patternUnits="userSpaceOnUse" :x="g.origin" :width="data.stripePitch" height="1"><rect :x="data.stripePitch*(1-data.barFillRatio)/2" y="0" :width="data.stripePitch*data.barFillRatio" height="1" fill="white"/></pattern><mask :id="id+'-m'+g.key" maskUnits="userSpaceOnUse" x="0" y="0" :width="data.frame[0]" :height="data.frame[1]"><rect x="0" y="0" :width="data.frame[0]" :height="data.frame[1]" :fill="`url(#${id}-p${g.key})`"/></mask></template></defs>
  <path v-for="g in groups" :key="g.key" :d="g.path" :fill="g.bars[0]?.fill" :mask="data.mode==='changes' && data.stripePitch?`url(#${id}-m${g.key})`:undefined" :data-rank-bar-group="g.key"/>
  <rect v-if="result.g!.zero" v-bind="result.g!.zero" data-rank-zero/>
 </svg>
</template>
