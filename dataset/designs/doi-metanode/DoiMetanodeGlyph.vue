<script setup lang="ts">
import {computed,useId} from 'vue';import {doiMetaGeometry,type DoiMetaData} from './doi-metanode';
const props=defineProps<{data:DoiMetaData}>(),filterId='doi-meta-'+useId();const result=computed(()=>{try{return {g:doiMetaGeometry(props.data),error:''};}catch(e){return {g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template><p v-if="result.error" role="status">{{result.error}}</p><svg v-else :viewBox="result.g!.viewBox.join(' ')" role="img" aria-label="Modular DOI subgraph aggregate glyph" :data-doi-meta-status="result.g!.status" :data-upper-state="result.g!.upperState" :data-lower-state="result.g!.lowerState"><defs v-if="data.softness"><filter :id="filterId" filterUnits="userSpaceOnUse" :x="result.g!.viewBox[0]" :y="result.g!.viewBox[1]" :width="result.g!.viewBox[2]" :height="result.g!.viewBox[3]" color-interpolation-filters="sRGB"><feGaussianBlur :stdDeviation="data.softness"/></filter></defs><g :filter="data.softness?`url(#${filterId})`:undefined">
<circle :cx="data.center[0]" :cy="data.center[1]" :r="data.radius" :fill="data.background" :stroke="data.stroke" :stroke-width="data.strokeWidth" data-doi-meta-outline/>
<path v-if="result.g!.upperPath" :d="result.g!.upperPath" :fill="data.fill" :stroke="data.stroke" :stroke-width="data.strokeWidth" :data-upper-angle="result.g!.upperAngle" data-doi-meta-upper/>
<path v-if="result.g!.lowerPath" :d="result.g!.lowerPath" :fill="data.fill" :stroke="data.stroke" :stroke-width="data.strokeWidth" :data-lower-ratio="result.g!.lowerRatio" data-doi-meta-lower/>
<text v-for="m in result.g!.markers" :key="m.channel" :x="m.x" :y="m.y" text-anchor="middle" dominant-baseline="central" font-family="Arial,sans-serif" :font-size="data.stateRadius*1.4" :fill="data.stroke" :data-doi-meta-marker="m.channel">{{m.text}}</text>
</g></svg></template>
