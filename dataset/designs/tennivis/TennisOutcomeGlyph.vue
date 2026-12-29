<script setup lang="ts">
import { computed, useId } from 'vue'
import { tennisGeometry, type TennisData } from './tennivis'
import { tennisPrintGeometry, type TennisPrintProfile } from './tennivis-print'

const props = defineProps<{data: TennisData & {printProfile?: TennisPrintProfile}}>()
const printId = useId()
const result = computed(() => {
  try {
    return {g: tennisGeometry(props.data), print: tennisPrintGeometry(props.data, printId), error: ''}
  } catch (error) {
    return {g: null, print: null, error: error instanceof Error ? error.message : String(error)}
  }
})
</script>

<template>
  <p v-if="result.error" role="status">{{result.error}}</p>
  <svg v-else :viewBox="result.g!.viewBox" role="img" aria-label="TenniVis point outcome glyph" :data-state="result.g!.status">
    <rect :x="result.g!.bounds[0]" :y="result.g!.bounds[1]" :width="result.g!.bounds[2]"
      :height="result.g!.bounds[3]" :fill="data.palette.background" />
    <g :transform="`translate(${data.center.join(' ')}) scale(1 ${data.aspect})`" :opacity="data.opacity">
      <template v-if="result.g!.showBody">
        <defs v-if="result.print?.letter?.gradient">
          <linearGradient v-bind="result.print.letter.gradient.attributes">
            <stop v-for="(stop,index) in result.print.letter.gradient.stops" :key="index" v-bind="stop" />
          </linearGradient>
        </defs>
        <g v-if="result.print" :transform="result.print.badge.transform" data-tennis-role="serve">
          <defs>
            <linearGradient v-for="(gradient,index) in result.print.badge.gradients" :key="index" v-bind="gradient.attributes">
              <stop v-for="(stop,slot) in gradient.stops" :key="slot" v-bind="stop" />
            </linearGradient>
          </defs>
          <path :d="result.print.badge.plate" :fill="result.print.badge.fill ?? data.palette.background" />
          <rect v-for="(span,index) in result.print.badge.crossSections" :key="index" v-bind="span" />
        </g>
        <g v-else-if="result.g!.triangle && result.g!.serveStroke" data-tennis-role="serve">
          <path :d="result.g!.triangle.d" :fill="result.g!.triangle.fill" />
          <path :d="result.g!.serveStroke.path" fill="none" stroke="black" :stroke-width="result.g!.serveStroke.width" />
        </g>
        <path v-else-if="result.g!.triangle" :d="result.g!.triangle.d" :fill="result.g!.triangle.fill"
          :stroke="result.g!.triangle.fill===data.palette.background?(data.serveOutline??data.palette.outline):data.palette.outline"
          :stroke-width="data.radius*data.triangleWidth" data-tennis-role="serve" />
        <g v-if="result.print?.bodyOptics" data-tennis-role="body">
          <defs>
            <radialGradient v-bind="result.print.bodyOptics.gradient.attributes">
              <stop v-for="(stop,index) in result.print.bodyOptics.gradient.stops" :key="index" v-bind="stop" />
            </radialGradient>
          </defs>
          <circle v-bind="result.print.bodyOptics.white" :fill="data.palette.background" />
          <circle v-bind="result.print.bodyOptics.ink" />
        </g>
        <circle v-else v-bind="result.print?.body ?? {r:data.radius*(1-data.ringWidth/2),'stroke-width':data.radius*data.ringWidth}"
          :fill="result.g!.fill" :stroke="result.g!.color" data-tennis-role="body" />
        <line v-for="(tick,index) in result.g!.ticks" :key="index"
          v-bind="result.print?.ticks?.[index] ?? {...tick,stroke:data.palette.background,'stroke-width':data.radius*data.tickWidth}"
          data-tennis-role="tick" />
        <text v-if="result.g!.letter" x="0" :y="data.radius*data.fontBaseline" text-anchor="middle"
          font-family="Arial,sans-serif" :font-weight="data.fontWeight??400"
          :font-size="data.radius*data.fontRatio"
          :fill="result.g!.solid?data.palette.background:result.g!.color"
          v-bind="result.print?.letter?.attributes ?? {}"
          data-tennis-role="outcome">{{result.g!.letter}}</text>
      </template>
      <text v-for="(point,index) in result.g!.unknown" :key="'u'+index" :x="point[0]" :y="point[1]+5"
        font-family="sans-serif" font-size="16" text-anchor="middle"
        fill="#333333" stroke="white" stroke-width="3" paint-order="stroke">?</text>
    </g>
  </svg>
</template>
