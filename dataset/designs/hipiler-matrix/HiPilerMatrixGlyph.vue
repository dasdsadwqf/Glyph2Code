<script setup lang="ts">
import { computed, useId } from 'vue'
import { hipilerMatrixGeometry, type HiPilerMatrixData } from './hipiler-matrix'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ data: HiPilerMatrixData }>()
const gradientPrefix = `hipiler-matrix-${useId()}`
const gradientId = (index: number) => `${gradientPrefix}-${index}`

const result = computed<{ snapshot: ReturnType<typeof hipilerMatrixGeometry> | null; error: string }>(previous => {
  try {
    return { snapshot: hipilerMatrixGeometry(props.data), error: '' }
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
    aria-label="HiPiler contact matrix glyph"
    :data-input-kind="result.snapshot.inputKind"
    :data-hipiler-state="result.snapshot.state"
    v-bind="$attrs"
  >
    <title v-if="result.snapshot.recordId !== null">{{ result.snapshot.recordId }}</title>
    <defs>
      <template v-for="(layer, index) in result.snapshot.layers" :key="layer.id">
        <linearGradient
          v-if="layer.kind === 'flame'"
          :id="gradientId(index)"
          v-bind="layer.axis"
          gradientUnits="userSpaceOnUse"
          spreadMethod="pad"
          color-interpolation="sRGB"
        >
          <stop v-for="stop in layer.stops" :key="stop.offset" :offset="stop.offset" :stop-color="stop.color" />
        </linearGradient>
      </template>
    </defs>
    <rect
      :x="result.snapshot.bounds[0]"
      :y="result.snapshot.bounds[1]"
      :width="result.snapshot.bounds[2]"
      :height="result.snapshot.bounds[3]"
      :fill="result.snapshot.background"
    />
    <g
      v-for="(layer, index) in result.snapshot.layers"
      :key="layer.id"
      :data-hipiler-layer="layer.kind"
      :data-hipiler-id="layer.id"
    >
      <template v-if="layer.kind === 'cell' || layer.kind === 'domain'">
        <rect
          v-bind="layer.rect"
          :fill="layer.fill"
          :fill-opacity="layer.opacity"
          :data-hipiler-value="layer.value ?? undefined"
          :data-hipiler-cell-state="layer.state"
          :data-row="layer.row"
          :data-column="layer.column"
        />
        <rect
          v-if="layer.outline"
          v-bind="layer.outline.rect"
          fill="none"
          :stroke="layer.outline.stroke.color"
          :stroke-width="layer.outline.stroke.width"
          :stroke-opacity="layer.outline.stroke.opacity"
          stroke-linejoin="round"
          data-hipiler-outline
        />
      </template>
      <ellipse
        v-else-if="layer.kind === 'loop'"
        v-bind="layer.ellipse"
        :fill="layer.color"
        :fill-opacity="layer.opacity"
      />
      <rect
        v-else-if="layer.kind === 'frame'"
        v-bind="layer.rect"
        fill="none"
        :stroke="layer.stroke.color"
        :stroke-width="layer.stroke.width"
        :stroke-opacity="layer.stroke.opacity"
        stroke-linejoin="round"
      />
      <line
        v-else-if="layer.kind === 'diagonal'"
        v-bind="layer.line"
        :stroke="layer.stroke.color"
        :stroke-width="layer.stroke.width"
        :stroke-opacity="layer.stroke.opacity"
        :stroke-linecap="layer.stroke.cap"
      />
      <line
        v-else-if="layer.kind === 'flame'"
        v-bind="layer.line"
        :stroke="`url(#${gradientId(index)})`"
        :stroke-width="layer.width"
        :stroke-linecap="layer.cap"
      />
    </g>
  </svg>
  <p v-if="result.error" role="status" v-bind="result.snapshot ? {} : $attrs">{{ result.error }}</p>
</template>
