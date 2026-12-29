<script setup lang="ts">
import { computed, useId } from 'vue'
import { resolveFilledRadialStarGlyph, type FilledRadialStarData, type FilledRadialStarRenderResult } from './filled-radial-star'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ data: FilledRadialStarData }>()
const clipId = `filled-radial-star-crop-${useId()}`
const result = computed<FilledRadialStarRenderResult>(previous => resolveFilledRadialStarGlyph(props.data, previous))
const geometry = computed(() => result.value.geometry)
const matrix = computed(() => {
  const transform = geometry.value?.transform
  if (!transform) return undefined
  const [sx, sy, tx, ty] = transform
  return `matrix(${sx} 0 0 ${sy} ${tx} ${ty})`
})
const clip = computed(() => {
  const box = geometry.value?.clipBox
  if (!box) return undefined
  const [x, y, right, bottom] = box
  return { x, y, width: right - x, height: bottom - y }
})
</script>

<template>
  <svg
    v-if="geometry"
    :class="$attrs.class"
    :viewBox="geometry.viewBox"
    overflow="hidden"
    role="img"
    aria-label="Filled star glyph"
    :data-input-kind="geometry.inputKind"
    :data-state="geometry.status"
    :data-record-id="geometry.recordId ?? undefined"
    :data-display-id="geometry.displayId ?? undefined"
  >
    <title v-if="geometry.recordId">{{ geometry.recordId }}</title>
    <desc v-if="geometry.status === 'unknown'">Unknown value for this record.</desc>
    <defs v-if="clip">
      <clipPath :id="clipId" clipPathUnits="userSpaceOnUse"><rect v-bind="clip" /></clipPath>
    </defs>
    <rect :width="geometry.frame[0]" :height="geometry.frame[1]" :fill="geometry.style.background" data-layer="background" />
    <g
      v-if="geometry.status === 'ready'"
      :transform="matrix"
      :clip-path="clip ? `url(#${clipId})` : undefined"
      data-layer="radial-star"
    >
      <polygon :points="geometry.points" :fill="geometry.style.fill" data-layer="fill" />
      <line
        v-for="axis in geometry.axes"
        :key="axis.index"
        :x1="geometry.center[0]"
        :y1="geometry.center[1]"
        :x2="axis.point.x"
        :y2="axis.point.y"
        :stroke="geometry.style.stroke"
        :stroke-width="geometry.style.strokeWidth"
        stroke-linecap="butt"
        data-layer="spoke"
      />
      <polygon
        :points="geometry.points"
        fill="none"
        :stroke="geometry.style.stroke"
        :stroke-width="geometry.style.strokeWidth"
        stroke-linejoin="miter"
        stroke-miterlimit="10"
        data-layer="contour"
      />
    </g>
  </svg>
  <p v-if="result.error" role="status">{{ result.error }}</p>
</template>
