<script setup lang="ts">
import{computed}from'vue';import{topicCoinGeometry,createTopicCanvasMeasure,type TopicCoinData}from'../_shared/topic-coin';const props=defineProps<{data:TopicCoinData}>();const measure=createTopicCanvasMeasure();
const result=computed(()=>{try{return{g:topicCoinGeometry(props.data,measure),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template>
 <p v-if="result.error" role="status">{{result.error}}</p>
 <svg v-else :viewBox="result.g!.viewBox" role="img" aria-label="DiTopView topic coin glyph" overflow="visible" :data-topic-layout="result.g!.layoutSource">
  <g :opacity="result.g!.opacity"><circle :cx="data.center[0]" :cy="data.center[1]" :r="result.g!.radius-result.g!.borderWidth/2" fill="#fbfbfb"/>
   <path v-for="(part,i) in result.g!.gray" :key="'gray'+i" :d="part.path" fill="#b8b8b8" stroke="white" :stroke-width="result.g!.style.dividerWidth"/>
   <path v-for="arc in result.g!.arcs" :key="arc.classIndex" :d="arc.path" :fill="arc.fill" :data-topic-class="arc.classIndex"/>
   <text v-for="(word,i) in result.g!.words" :key="word.text" :x="word.x" :y="word.y" :font-size="word.fontSize" :font-family="data.fontFamily" fill="black" :data-topic-word="i">{{word.text}}</text>
  </g>
  <text v-for="label in result.g!.labels" :key="label.classIndex" :x="label.x" :y="label.y" :font-size="label.fontSize" :font-family="data.valueFontFamily" :fill="label.fill" :stroke="label.strokeWidth?label.fill:undefined" :stroke-width="label.strokeWidth" :data-topic-label="label.classIndex">{{label.text}}</text>
 </svg>
 <p v-if="result.g" role="status" data-topic-layout-status>Layout · {{result.g.layoutSource==='source-cache'?'Reuse cached source layout for matching terms and weights':'Automatic layout based on current terms (a project approximation of RWordle)'}}</p>
</template>
