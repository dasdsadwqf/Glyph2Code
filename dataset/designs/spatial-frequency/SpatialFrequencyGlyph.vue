<script setup lang="ts">
import {computed} from 'vue'
import {spatialFrequencyGeometry, type SpatialFrequencyData} from './spatial-frequency'
import {sampleSpatialFrequencyPublication} from './spatial-frequency-sampling'

const props=defineProps<{data:SpatialFrequencyData}>()
const result=computed(()=>{
  try {
    const g=spatialFrequencyGeometry(props.data)
    const sampling=props.data.inputKind==='display-proxy' ? props.data.publicationSampling : undefined
    return {g,sampled:sampling ? sampleSpatialFrequencyPublication(props.data,g,sampling) : null,error:''}
  } catch (e) {
    return {g:null,sampled:null,error:e instanceof Error ? e.message : String(e)}
  }
})
</script>

<template>
  <p v-if="result.error" role="status">{{result.error}}</p>
  <svg v-else :viewBox="result.g!.viewBox.join(' ')" role="img" aria-label="Spatial frequency risk glyph"
    :data-frequency="result.g!.frequency" :data-record-id="result.g!.id">
    <title>{{result.g!.id}} · {{result.g!.frequency}}Period/Cycles</title>
    <rect width="100%" height="100%" :fill="data.background" />
    <circle v-bind="result.g!.outer" :fill="data.outerColor" :opacity="result.sampled ? 0 : undefined" data-sf-outer />
    <path :d="result.g!.path" :fill="data.waveColor" :opacity="result.sampled ? 0 : undefined" data-sf-wave />
    <circle v-bind="result.g!.inner" :fill="data.innerColor" :opacity="result.sampled ? 0 : undefined" data-sf-inner />
    <circle v-if="data.centerRatio>0" v-bind="result.g!.dot" :fill="data.centerColor"
      :opacity="result.sampled ? 0 : undefined" data-sf-center />
    <g v-if="result.sampled" data-sf-publication-sampling shape-rendering="crispEdges">
      <path v-for="entry in result.sampled.paths" :key="entry.fill" :fill="entry.fill" :d="entry.path" />
    </g>
  </svg>
</template>
