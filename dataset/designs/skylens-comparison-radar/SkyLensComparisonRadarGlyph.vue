<script setup lang="ts">
import { computed, useId } from 'vue'
import {
  resolveSkyLensComparisonRadarGlyph, type SkyLensComparisonRadarData, type SkyLensComparisonRadarRenderResult,
} from './skylens-comparison-radar'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ data: SkyLensComparisonRadarData }>()
const clipId = `skylens-comparison-radar-crop-${useId()}`
const result = computed<SkyLensComparisonRadarRenderResult>(previous => resolveSkyLensComparisonRadarGlyph(props.data, previous))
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
    aria-label="SkyLens comparison radar glyph"
    :data-input-kind="geometry.inputKind"
    :data-variant="geometry.variant"
    :data-state="geometry.status"
    :data-record-id="geometry.recordId ?? undefined"
    :data-display-id="geometry.displayId ?? undefined"
  >
    <title v-if="geometry.recordId">{{ geometry.recordId }}</title>
    <desc v-if="geometry.status === 'unknown'">Selected record attributes and scores unknown.</desc>
    <defs v-if="clip">
      <clipPath :id="clipId" clipPathUnits="userSpaceOnUse"><rect v-bind="clip" /></clipPath>
    </defs>
    <rect :width="geometry.frame[0]" :height="geometry.frame[1]" :fill="geometry.background" data-layer="background" />
    <g :transform="matrix" :clip-path="clip ? `url(#${clipId})` : undefined" data-layer="comparison-radar">
      <template v-for="mark in geometry.marks" :key="mark.id">
        <path
          v-if="mark.path"
          :d="mark.path"
          :fill="mark.fill ?? 'none'"
          :stroke="mark.stroke?.color"
          :stroke-width="mark.stroke?.width"
          :stroke-opacity="mark.stroke?.opacity"
          :stroke-linecap="mark.stroke?.cap"
          :stroke-linejoin="mark.stroke?.join"
          :stroke-dasharray="mark.stroke?.dashArray.length ? mark.stroke.dashArray.join(' ') : undefined"
          :stroke-dashoffset="mark.stroke?.dashArray.length ? mark.stroke.dashOffset : undefined"
          :stroke-miterlimit="mark.stroke?.join === 'miter' ? 10 : undefined"
          :opacity="mark.opacity"
          :data-layer="mark.role"
          :data-axis-id="mark.axisId"
          :data-profile-id="mark.profileId"
          :data-source-seq="mark.sourceSeq"
        />
        <ellipse
          v-else-if="mark.ellipse"
          :cx="mark.ellipse.center[0]"
          :cy="mark.ellipse.center[1]"
          :rx="mark.ellipse.radii[0]"
          :ry="mark.ellipse.radii[1]"
          :fill="mark.fill ?? 'none'"
          :stroke="mark.stroke?.color"
          :stroke-width="mark.stroke?.width"
          :stroke-opacity="mark.stroke?.opacity"
          :stroke-linecap="mark.stroke?.cap"
          :stroke-dasharray="mark.stroke?.dashArray.length ? mark.stroke.dashArray.join(' ') : undefined"
          :stroke-dashoffset="mark.stroke?.dashArray.length ? mark.stroke.dashOffset : undefined"
          :opacity="mark.opacity"
          :data-layer="mark.role"
          :data-axis-id="mark.axisId"
          :data-profile-id="mark.profileId"
          :data-source-seq="mark.sourceSeq"
        />
        <text
          v-else-if="mark.label"
          :x="mark.label.position[0]"
          :y="mark.label.position[1]"
          :fill="mark.fill"
          :font-size="mark.label.fontSize"
          :font-family="mark.label.fontFamily"
          :font-weight="mark.label.fontWeight"
          :text-anchor="mark.label.anchor"
          :transform="mark.label.rotate ? `rotate(${mark.label.rotate} ${mark.label.position.join(' ')})` : undefined"
          :data-layer="mark.role"
          :data-axis-id="mark.axisId"
          :data-source-seq="mark.sourceSeq"
        >{{ mark.label.text }}</text>
      </template>
    </g>
  </svg>
  <p v-if="result.error" role="status">{{ result.error }}</p>
</template>
