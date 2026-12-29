<script setup lang="ts">
import {shallowRef, useId, watch} from 'vue'
import {conceptEvaGeometry, type ConceptEvaInput} from './concept-eva-glyph'

const props = defineProps<{data: ConceptEvaInput}>()
const glyph = shallowRef<ReturnType<typeof conceptEvaGeometry>>()
const error = shallowRef('')
const clipId = `concept-eva-circle-${useId()}`
watch(() => props.data, data => {
  try {
    glyph.value = conceptEvaGeometry(data)
    error.value = ''
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason)
  }
}, {immediate: true, deep: true})
</script>

<template>
  <svg v-if="glyph" xmlns="http://www.w3.org/2000/svg" :viewBox="`0 0 ${glyph.layout.frame.join(' ')}`"
    role="img" :aria-label="glyph.concept ? `Concept distribution ${glyph.concept}` : 'Concept distribution in document and summary'"
    :data-input-kind="glyph.inputKind" :data-concept-eva-document="glyph.documentState"
    :data-concept-eva-summary="glyph.summaryState" :data-concept-eva-dominance="glyph.dominanceState"
    :data-concept-eva-radius="glyph.radius">
    <defs v-if="glyph.radius !== null">
      <clipPath :id="clipId">
        <circle :cx="glyph.layout.center[0]" :cy="glyph.layout.center[1]" :r="glyph.radius" />
      </clipPath>
    </defs>
    <rect width="100%" height="100%" :fill="glyph.background" />
    <g :clip-path="glyph.radius !== null ? `url(#${clipId})` : undefined">
      <rect v-for="bar in glyph.bars" :key="bar.index" :x="bar.x" :y="bar.y" :width="bar.width" :height="bar.height"
        :fill="glyph.style.documentColor" data-concept-eva-role="document-section" :data-index="bar.index" />
      <path v-if="glyph.summaryPath" :d="glyph.summaryPath" :fill="glyph.style.summaryColor"
        data-concept-eva-role="summary-density" />
    </g>
    <rect v-if="glyph.axis" :x="glyph.axis.x" :y="glyph.axis.top" :width="glyph.axis.width" :height="glyph.axis.height"
      :fill="glyph.axis.color" data-concept-eva-role="axis" />
    <circle v-if="glyph.ring && glyph.radius !== null" :cx="glyph.layout.center[0]" :cy="glyph.layout.center[1]" :r="glyph.radius"
      fill="none" :stroke="glyph.style.selectionColor" :stroke-width="glyph.style.selectionWidth"
      data-concept-eva-role="selection-ring" />
    <polygon v-for="guide in glyph.guides" :key="guide.role" :points="guide.points" :fill="guide.color"
      :data-concept-eva-annotation="guide.role" />
  </svg>
  <p v-if="error" role="alert" data-concept-eva-error>{{ error }}</p>
</template>
