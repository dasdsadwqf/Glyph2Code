<script setup lang="ts">
import { computed, useId } from 'vue'
import type { AorticVortexData } from './aortic-vortex'
import { resolveAorticVortexRender, type AorticVortexRenderResult } from './aortic-vortex-render'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ data: AorticVortexData }>()
const id = useId()
const gradientId = `aortic-vortex-background-${id}`
const clipId = `aortic-vortex-crop-${id}`
const result = computed<AorticVortexRenderResult>(previous => resolveAorticVortexRender(props.data, previous))
const geometry = computed(() => result.value.snapshot?.geometry)
const background = computed(() => geometry.value?.style.background)
const matrix = computed(() => {
  if (!geometry.value?.transform) return undefined
  const [sx, sy, tx, ty] = geometry.value.transform
  return `matrix(${sx} 0 0 ${sy} ${tx} ${ty})`
})
</script>

<template>
  <svg
    v-if="geometry"
    :class="$attrs.class"
    :viewBox="geometry.viewBox"
    overflow="hidden"
    role="img"
    aria-label="Aortic vortex glyph"
    :data-input-kind="geometry.inputKind"
    :data-state="geometry.state"
    :data-record-id="geometry.recordId ?? undefined"
    :data-display-id="geometry.displayId ?? undefined"
    :data-record-kind="geometry.record ? geometry.record.kind ?? 'lambda2' : undefined"
    :data-radial-interpolation="geometry.options.radialInterpolation"
    :data-clip-to-frame="geometry.clipToFrame"
  >
    <title v-if="geometry.recordId">{{ geometry.recordId }}</title>
    <defs v-if="geometry.clipToFrame || typeof background === 'object'">
      <clipPath v-if="geometry.clipToFrame" :id="clipId" clipPathUnits="userSpaceOnUse">
        <rect v-bind="geometry.bounds" />
      </clipPath>
      <linearGradient v-if="typeof background === 'object'" :id="gradientId" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop v-for="{ offset, color } in background.stops" :key="offset" :offset="offset" :stop-color="color" />
      </linearGradient>
    </defs>
    <rect v-bind="geometry.bounds" :fill="typeof background === 'string' ? background : `url(#${gradientId})`" data-layer="background" />
    <g :clip-path="geometry.clipToFrame ? `url(#${clipId})` : undefined">
      <g :transform="geometry.sourcePublicationSampling ? undefined : matrix">
        <image
          :width="geometry.sourcePublicationSampling ? geometry.bounds.width : geometry.layout.frame[0]"
          :height="geometry.sourcePublicationSampling ? geometry.bounds.height : geometry.layout.frame[1]"
          :href="result.snapshot?.nativeHref"
          preserveAspectRatio="none"
          data-layer="dynamic-field"
          :data-raster-width="result.snapshot?.imageFrame.width"
          :data-raster-height="result.snapshot?.imageFrame.height"
          :data-publication-sampling="geometry.sourcePublicationSampling ? 'nearest' : undefined"
        />
        <g
          v-if="geometry.guides.length && geometry.style.guides && !geometry.sourceGuideInk"
          :transform="geometry.sourcePublicationSampling ? matrix : undefined"
          :stroke="geometry.style.guides.color"
          :stroke-width="geometry.style.guides.width"
          :stroke-opacity="geometry.style.guides.opacity"
          data-layer="guides"
        >
          <line
            v-for="({ from, to }, index) in geometry.guides" :key="index"
            :x1="from[0]" :y1="from[1]" :x2="to[0]" :y2="to[1]"
          />
        </g>
        <circle
          v-if="geometry.style.border"
          :transform="geometry.sourcePublicationSampling ? matrix : undefined"
          :cx="geometry.layout.center[0]" :cy="geometry.layout.center[1]" :r="geometry.layout.radius"
          fill="none"
          :stroke="geometry.style.border.color"
          :stroke-width="geometry.style.border.width"
          :stroke-opacity="geometry.style.border.opacity"
          data-layer="border"
        />
      </g>
      <g v-if="geometry.sourceLines.length" data-layer="source-context">
        <line
          v-for="({ from, to, color, width, opacity }, index) in geometry.sourceLines" :key="index"
          :x1="from[0]" :y1="from[1]" :x2="to[0]" :y2="to[1]"
          :stroke="color" :stroke-width="width" :stroke-opacity="opacity"
        />
      </g>
      <text
        v-if="geometry.sourceLabel && !geometry.sourceLabel.optical"
        :x="geometry.sourceLabel.baseline[0]"
        :y="geometry.sourceLabel.baseline[1]"
        :font-size="geometry.sourceLabel.size"
        font-family="Times New Roman, serif"
        :fill="`rgb(${geometry.sourceLabel.ink},${geometry.sourceLabel.ink},${geometry.sourceLabel.ink})`"
        stroke="#ffffff"
        :stroke-width="2 * geometry.sourceLabel.haloRadius"
        stroke-linejoin="round"
        paint-order="stroke fill"
        data-layer="source-grid-label"
      >{{ geometry.sourceLabel.value }}</text>
      <desc v-else-if="geometry.sourceLabel" data-layer="source-grid-label">{{ geometry.sourceLabel.value }}</desc>
    </g>
  </svg>
  <p v-if="result.error" role="status">{{ result.error }}</p>
</template>
