<script setup lang="ts">
import{computed,useId}from'vue';import{cohortRaincloudGeometry,type CohortRaincloudData}from'./cohort-raincloud';
import {sampledBlueFrame} from './cohort-raincloud-blue-frame';
const props=defineProps<{data:CohortRaincloudData}>(),uid=useId();
const result=computed(()=>{try{return{g:cohortRaincloudGeometry(props.data),error:''};}catch(e){return{g:null,error:String(e instanceof Error?e.message:e)};}});
const blueFrame = computed(() => props.data.publication?.blueFrameSampling ? sampledBlueFrame(props.data) : []);
</script>
<template>
  <p v-if="result.error" role="status">{{result.error}}</p>
  <svg v-else-if="result.g?.publication" :viewBox="result.g.viewBox.join(' ')" role="img"
    aria-label="Two-cohort raincloud glyph" :data-unit-id="result.g.unitId" data-cohort-publication>
    <title>{{ result.g.unitId }} · Two cohort distributions and samples</title>
    <rect :width="result.g.viewBox[2]" :height="result.g.viewBox[3]" :fill="data.background" />
    <g style="isolation:isolate">
      <rect v-for="(sample, i) in result.g.publication.rug" :key="i"
        :x="sample.x" :y="sample.y" :width="sample.width" :height="sample.height"
        :fill="data.colors[sample.cohort]" :data-cohort-rug="sample.cohort" data-cohort-sample
        :style="sample.cohort===0 ? 'mix-blend-mode:hue' : undefined" />
    </g>
    <rect v-for="(cell, i) in result.g.publication.hueCells" :key="'hue'+i"
      :x="cell.x" :y="cell.y" width="1" :height="cell.height" :fill="cell.fill" data-cohort-publication-hue />
    <g v-for="(profile, j) in result.g.publication.profiles" :key="j"
      :data-cohort="j" data-sample-count="unknown" data-sample-status="publication-sampled">
      <path :d="profile.path" :fill="data.colors[j]" data-cohort-density />
    </g>
    <path :d="result.g.publication.overlap" :fill="data.overlapColor" data-cohort-overlap />
    <rect :x="result.g.publication.frame.x" :y="result.g.publication.frame.y"
      :width="result.g.publication.frame.width" :height="result.g.publication.frame.height" fill="none"
      :stroke="data.borderColor" :stroke-width="result.g.publication.frame.strokeWidth" data-cohort-rug-frame />
    <rect v-for="span in blueFrame" :key="span.x" v-bind="span" height="1" data-cohort-blue-frame />
  </svg>
  <svg v-else :viewBox="result.g!.viewBox.join(' ')" role="img" aria-label="Two-cohort raincloud glyph" :data-unit-id="result.g!.unitId"><title>{{result.g!.unitId}} · Two cohort distributions and samples</title><rect :x="result.g!.viewBox[0]" :y="result.g!.viewBox[1]" :width="result.g!.viewBox[2]" :height="result.g!.viewBox[3]" :fill="data.background"/><defs><clipPath :id="uid+'overlap'"><path :d="result.g!.cohorts[0]!.path"/></clipPath></defs><g v-for="(c,j) in result.g!.cohorts" :key="j" :data-cohort="j" :data-cohort-id="c.id" :data-sample-count="c.sampleCount===null?'unknown':c.sampleCount" :data-sample-status="c.status"><path v-if="c.path" :d="c.path" :fill="c.color" data-cohort-density/></g><path v-if="result.g!.hasOverlap" :d="result.g!.cohorts[1]!.path" :clip-path="'url(#'+uid+'overlap)'" :fill="result.g!.overlapColor" data-cohort-overlap/><g v-for="(c,j) in result.g!.cohorts" :key="'rug'+j" :data-cohort-rug="j"><line v-for="(p,i) in c.rug" :key="i" :x1="p.x" :x2="p.x" :y1="p.y1" :y2="p.y2" :stroke="c.color" :stroke-width="data.rugWidth" data-cohort-sample/></g><rect v-bind="result.g!.rugFrame" fill="none" :stroke="data.borderColor" :stroke-width="data.strokeWidth" data-cohort-rug-frame/></svg></template>
