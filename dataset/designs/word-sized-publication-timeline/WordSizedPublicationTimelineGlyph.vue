<script setup lang="ts">
import { computed, useTemplateRef, watchPostEffect } from 'vue'
import { wordSizedPublicationTimelineGeometry, type WordSizedPublicationTimelineData } from './word-sized-publication-timeline'

import { timelinePublicationPixels, timelinePublicationProfile } from './word-sized-publication-timeline-print'

const props = defineProps<{ data: WordSizedPublicationTimelineData }>()
const view = computed(() => wordSizedPublicationTimelineGeometry(props.data))
const publication = computed(() => timelinePublicationPixels(props.data, timelinePublicationProfile))
const canvas = useTemplateRef<HTMLCanvasElement>('publicationCanvas')

watchPostEffect(() => {
  const image = publication.value
  const context = canvas.value?.getContext('2d', { alpha: false })
  if (!context || !image) return
  const output = context.createImageData(image.width, image.height)
  output.data.set(image.rgba)
  context.putImageData(output, 0, 0)
})
</script>

<template>
  <canvas v-if="publication" ref="publicationCanvas" :width="publication.width" :height="publication.height"
    role="img" aria-label="Annual publication spark bars" data-publication-timeline-sampling="source-native-linear"
    :data-input-kind="data.inputKind" :data-publication-timeline-first="view.firstYear"
    :data-publication-timeline-last="view.lastYear" />
  <svg v-else xmlns="http://www.w3.org/2000/svg" :viewBox="`0 0 ${view.frame.join(' ')}`" overflow="hidden"
    role="img" aria-label="Annual publication spark bars" :data-input-kind="data.inputKind"
    :data-publication-timeline-first="view.firstYear" :data-publication-timeline-last="view.lastYear">
    <rect width="100%" height="100%" fill="white" />
    <rect v-for="(box, index) in view.print?.periodBands" :key="'period-' + index"
      :x="box[0]" :y="box[1]" :width="box[2]" :height="box[3]" fill="#cccccc" data-publication-timeline-role="period-band" />
    <rect v-for="bar in view.bars" :key="bar.year"
      :x="bar.x" :y="bar.y" :width="bar.width" :height="bar.height" fill="black"
      :data-publication-timeline-year="bar.year" :data-publication-timeline-count="bar.count" />
    <g v-if="view.print" data-publication-timeline-role="page-context">
      <rect :x="view.print.border.bounds[0]" :y="view.print.border.bounds[1]"
        :width="view.print.border.bounds[2]" :height="view.print.border.bounds[3]"
        :stroke-width="view.print.border.width" stroke="black" fill="none" data-publication-timeline-role="chart-border" />
      <rect v-for="band in view.print.ruleBands" :key="band.top" :y="band.top"
        width="100%" :height="band.height" fill="black" data-publication-timeline-role="paper-rule" />
      <ellipse :cx="view.print.period.center[0]" :cy="view.print.period.center[1]"
        :rx="view.print.period.radii[0]" :ry="view.print.period.radii[1]" fill="black" data-publication-timeline-role="punctuation" />
    </g>
  </svg>
</template>
