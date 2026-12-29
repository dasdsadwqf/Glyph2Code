<script setup lang="ts">
import { computed, useId } from 'vue'
import { incrementalClassifierGeometry, type ClassifierData, type ClassifierLabel } from './incremental-classifier'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ data: ClassifierData }>()
const filterId = `incremental-classifier-${useId()}`

function makeSnapshot(data: ClassifierData) {
  const geometry = incrementalClassifierGeometry(data)
  const { style } = data
  function snapshotRow(label: ClassifierLabel, predictedFill: string, annotatedFill: string) {
    const { predicted, annotated, correct, state, marker, counts } = geometry.rows[label]
    const rowTitle = label === 'positive' ? 'Positive class' : 'Negative class'
    return {
      label, state, marker,
      title: counts ? `${rowTitle}, Prediction ${counts.predicted}, Human annotation ${counts.annotated}, Correct ${counts.correct}` : null,
      layers: [
        { field: 'predicted', rect: predicted, fill: predictedFill },
        { field: 'annotated', rect: annotated, fill: annotatedFill },
        { field: 'correct', rect: correct, fill: annotatedFill },
      ],
    }
  }
  return {
    inputKind: data.inputKind,
    recordId: geometry.recordId,
    viewBox: geometry.viewBox,
    frame: geometry.background,
    background: style.background,
    unknownColor: style.unknownColor,
    softness: style.softness ?? 0,
    rows: [
      snapshotRow('positive', style.positivePredicted, style.positiveAnnotated),
      snapshotRow('negative', style.negativePredicted, style.negativeAnnotated),
    ],
  }
}

const result = computed<{ snapshot: ReturnType<typeof makeSnapshot> | null; error: string }>(previous => {
  try {
    return { snapshot: makeSnapshot(props.data), error: '' }
  } catch (error) {
    return { snapshot: previous?.snapshot ?? null, error: error instanceof Error ? error.message : String(error) }
  }
})
</script>

<template>
  <svg
    v-if="result.snapshot"
    :viewBox="result.snapshot.viewBox"
    role="img"
    aria-label="Classifier annotation summary glyph"
    :data-input-kind="result.snapshot.inputKind"
    v-bind="$attrs"
  >
    <title v-if="result.snapshot.recordId !== null">{{ result.snapshot.recordId }}</title>
    <defs v-if="result.snapshot.softness > 0">
      <filter :id="filterId" x="-100%" y="-100%" width="300%" height="300%" color-interpolation-filters="sRGB">
        <feGaussianBlur :stdDeviation="result.snapshot.softness" />
      </filter>
    </defs>
    <rect v-bind="result.snapshot.frame" :fill="result.snapshot.background" />
    <g :filter="result.snapshot.softness > 0 ? `url(#${filterId})` : undefined">
      <g
        v-for="row in result.snapshot.rows"
        :key="row.label"
        :data-classifier-row="row.label"
        :data-classifier-state="row.state"
      >
        <title v-if="row.title !== null">{{ row.title }}</title>
        <template v-for="layer in row.layers" :key="layer.field">
          <rect v-if="layer.rect" v-bind="layer.rect" :fill="layer.fill" :data-classifier-field="layer.field" />
        </template>
        <text
          v-if="row.marker"
          :x="row.marker.x"
          :y="row.marker.y"
          :font-size="row.marker.size"
          :fill="result.snapshot.unknownColor"
          :data-classifier-unknown="row.label"
          dominant-baseline="central"
          font-family="sans-serif"
          text-anchor="middle"
        >{{ row.marker.label }}</text>
      </g>
    </g>
  </svg>
  <p v-if="result.error" role="status" v-bind="result.snapshot ? {} : $attrs">{{ result.error }}</p>
</template>
