<script setup lang="ts">
import {computed}from'vue';
import OrderedStarGlyph from '../_shared/ordered-star/OrderedStarGlyph.vue';
import {surveyProfileGeometry,type SurveyProfileData}from'./survey-profile';
const props=defineProps<{data:SurveyProfileData}>();
const result=computed(()=>{try{return{g:surveyProfileGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template>
 <svg v-if="result.g" :viewBox="result.g.viewBox.join(' ')" role="img" aria-label="Review position encoding glyph">
  <OrderedStarGlyph v-if="result.g.radial" v-bind="result.g.radial" :x="result.g.viewBox[0]" :y="result.g.viewBox[1]" :width="result.g.viewBox[2]" :height="result.g.viewBox[3]"/>
  <g v-else :stroke="data.color" fill="none">
   <polyline v-for="(axis,i) in result.g.axes" :key="i" :points="axis.map(p=>p.join(',')).join(' ')" :stroke-width="data.axisWidth" data-profile-axis/>
   <polyline :points="result.g.points.map(p=>p.join(',')).join(' ')" :stroke-width="data.strokeWidth" stroke-linejoin="round" data-profile-values/>
  </g>
 </svg>
 <p v-else role="status">{{result.error}}</p>
</template>
