<script setup lang="ts">
import {computed, useId} from 'vue'
import {ecoalEventGeometry, type EcoalEventInput} from './ecoal-event'

const props = defineProps<{data: EcoalEventInput}>()
const labelClip = useId()
const publicationSoftness = useId()
const model = computed(() => {
  try { return {glyph: ecoalEventGeometry(props.data), error: null} }
  catch (error) { return {glyph: null, error: error instanceof Error ? error.message : String(error)} }
})
</script>

<template>
  <svg v-if="model.glyph" :viewBox="`0 0 ${data.layout.frame.join(' ')}`" overflow="hidden"
    role="img" aria-label="ECoalVis sensor event" data-ecoal-event :data-input-kind="data.inputKind"
    :data-state="model.glyph.state" :data-unknown-fields="model.glyph.unknownFields.join(',')">
    <g v-if="model.glyph.publication" data-ecoal-publication>
      <rect :x="model.glyph.publication.cardBox[0]" :y="model.glyph.publication.cardBox[1]"
        :width="model.glyph.publication.cardBox[2]" :height="model.glyph.publication.cardBox[3]"
        :fill="data.layout.background" :stroke="data.layout.outline" :stroke-width="model.glyph.publication.cardStroke"
        data-ecoal-role="card" />
      <path v-if="model.glyph.trendShape" :d="model.glyph.trendShape" :fill="data.layout.trendColor"
        :data-trend="model.glyph.trend" data-ecoal-role="trend" />
      <rect :x="model.glyph.publication.stageBox[0]" :y="model.glyph.publication.stageBox[1]"
        :width="model.glyph.publication.stageBox[2]" :height="model.glyph.publication.stageBox[3]"
        :fill="model.glyph.stageColor ?? '#c8c8ce'" data-ecoal-role="stage" />
      <g :transform="`translate(${model.glyph.publication.sensor.cx} ${model.glyph.publication.sensor.cy})`" data-ecoal-role="sensor">
        <circle :r="model.glyph.publication.sensor.radius" fill="none" stroke="white" :stroke-width="model.glyph.publication.sensor.strokeWidth" />
        <path v-if="model.glyph.sensorShape" :d="model.glyph.sensorShape" fill="white" />
      </g>
      <defs><filter :id="publicationSoftness"><feGaussianBlur :stdDeviation="model.glyph.publication.label.edgeSoftness" /></filter></defs>
      <g :fill="data.layout.textColor" :font-size="model.glyph.publication.label.fontSize" font-family="Arial, sans-serif"
        :filter="`url(#${publicationSoftness})`" data-ecoal-role="label" :data-event-kind="model.glyph.eventKind">
        <text :x="model.glyph.publication.label.prefixX" :y="model.glyph.publication.label.baseline">{{model.glyph.eventPrefix}}</text>
        <text :transform="`translate(${model.glyph.publication.label.nameX} ${model.glyph.publication.label.baseline}) scale(${model.glyph.publication.label.nameScale.join(' ')})`">{{model.glyph.sensorName}}</text>
      </g>
    </g>
    <g v-else-if="model.glyph.state !== 'empty'">
      <rect :x="data.layout.margin-1" :y="data.layout.margin-1"
        :width="model.glyph.width-2*data.layout.margin+2" :height="model.glyph.height-2*data.layout.margin+2"
        :fill="data.layout.background" :stroke="data.layout.outline" stroke-width=".9" data-ecoal-role="card" />
      <path v-if="model.glyph.trendShape" :d="model.glyph.trendShape" :fill="data.layout.trendColor"
        :data-trend="model.glyph.trend" data-ecoal-role="trend" />
      <rect :x="data.layout.margin" :y="data.layout.margin" :width="data.layout.iconWidth"
        :height="model.glyph.height-2*data.layout.margin" :fill="model.glyph.stageColor ?? '#c8c8ce'" data-ecoal-role="stage" />
      <g :transform="`translate(${data.layout.margin+data.layout.iconWidth/2} ${model.glyph.height/2})`" data-ecoal-role="sensor">
        <circle :r="model.glyph.iconRadius" fill="none" stroke="white" :stroke-width="model.glyph.iconRadius*.21" />
        <path v-if="model.glyph.sensorShape" :d="model.glyph.sensorShape" fill="white" />
        <text v-else fill="white" text-anchor="middle" dominant-baseline="central">?</text>
      </g>
      <defs><clipPath :id="labelClip"><rect x="0" y="0" :width="model.glyph.width-data.layout.margin" :height="model.glyph.height" /></clipPath></defs>
      <text :x="2*data.layout.margin+data.layout.iconWidth" :y="model.glyph.height/2" dominant-baseline="central"
        :clip-path="`url(#${labelClip})`" :fill="data.layout.textColor" :font-size="data.layout.fontSize"
        font-family="Arial, sans-serif" data-ecoal-role="label" :data-event-kind="model.glyph.eventKind">{{model.glyph.label}}</text>
    </g>
  </svg>
  <p v-else role="alert">{{model.error}}</p>
</template>
