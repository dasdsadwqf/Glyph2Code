<script setup lang="ts">
import{computed,useId}from'vue';import{sgRadGeometry,type SgRadData}from'./sg-rad';const props=defineProps<{data:SgRadData}>();const id=useId().replace(/[^a-zA-Z0-9_-]/g,'');const result=computed(()=>{try{return{g:sgRadGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template>
 <p v-if="result.error" role="status">{{result.error}}</p>
 <svg v-else :viewBox="result.g!.viewBox" role="img" aria-label="SG-RAD risk factor glyph">
  <defs><pattern :id="id+'-missing'" patternUnits="userSpaceOnUse" width="5" height="5" patternTransform="rotate(45)"><rect width="5" height="5" fill="#dddddd"/><path d="M0 0V5" stroke="#777" stroke-width="1"/></pattern></defs>
  <path v-for="(s,i) in result.g!.sectors" :key="i" :d="s.path" :fill="s.missing?`url(#${id}-missing)`:s.fill" :data-sg-sector="i" :data-growth="s.growth===null?'unknown':s.growth"><title>{{s.label}}</title></path>
  <line v-for="(l,i) in result.g!.dividers" :key="'l'+i" v-bind="l" stroke="#595959" :stroke-width="data.strokeWidth"/>
  <circle :cx="result.g!.cx" :cy="result.g!.cy" :r="result.g!.outer" fill="none" stroke="#595959" :stroke-width="data.strokeWidth"/>
  <circle v-if="result.g!.centerFill" :cx="result.g!.cx" :cy="result.g!.cy" :r="result.g!.inner" :fill="result.g!.centerFill" stroke="#595959" :stroke-width="data.strokeWidth" data-sg-count><title>{{data.attributes.length}}attributes</title></circle>
  <text v-for="(s,i) in result.g!.sectors" :key="'u'+i" v-show="s.unbounded" :x="result.g!.cx+data.radius*.75*Math.cos((-90+(i+.5)*360/data.attributes.length)*Math.PI/180)" :y="result.g!.cy+data.radius*.75*Math.sin((-90+(i+.5)*360/data.attributes.length)*Math.PI/180)" fill="white" text-anchor="middle" dominant-baseline="central" :font-size="data.radius*.28">∞</text>
 </svg>
</template>
