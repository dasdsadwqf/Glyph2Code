<script setup lang="ts">
import { computed, useId } from 'vue'
import { resolveSkyLensDominationGlyph, type SkyLensDominationData, type SkyLensDominationRenderResult } from './skylens-domination'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ data: SkyLensDominationData }>()
const clipId = `skylens-domination-crop-${useId()}`
const result = computed<SkyLensDominationRenderResult>(previous => resolveSkyLensDominationGlyph(props.data, previous))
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
    aria-label="SkyLens dominance comparison glyph"
    :data-input-kind="geometry.inputKind"
    :data-state="geometry.status"
    :data-record-id="geometry.recordId ?? undefined"
    :data-display-id="geometry.displayId ?? undefined"
    :data-selected-id="geometry.record?.selectedId ?? undefined"
    :data-union-count="geometry.unionCount ?? undefined"
  >
    <title v-if="geometry.recordId">{{ geometry.recordId }}</title>
    <desc v-if="geometry.status === 'unknown'">Dominance sets unknown for some members.</desc>
    <desc v-else-if="geometry.status === 'empty'">These members dominate no records.</desc>
    <defs v-if="clip">
      <clipPath :id="clipId" clipPathUnits="userSpaceOnUse"><rect v-bind="clip" /></clipPath>
    </defs>
    <rect :width="geometry.frame[0]" :height="geometry.frame[1]" :fill="geometry.style.background" data-layer="background" />
    <g :transform="matrix" :clip-path="clip ? `url(#${clipId})` : undefined" data-layer="domination">
      <template v-for="mark in geometry.paint" :key="mark.id">
        <text
          v-if="mark.kind === 'context-text'"
          :x="mark.positionPx[0]"
          :y="mark.positionPx[1]"
          :fill="mark.fill"
          :font-size="mark.fontSizePx"
          :font-family="mark.fontFamily"
          :font-weight="mark.fontWeight"
          :text-anchor="mark.textAnchor"
          :transform="mark.rotateDeg === undefined ? undefined : `rotate(${mark.rotateDeg} ${mark.positionPx.join(' ')})`"
          :data-layer="mark.role"
          :data-source-seq="mark.sourceSeq"
        >{{ mark.text }}</text>
        <path
          v-else
          :d="mark.d"
          :fill="mark.fill"
          :stroke="mark.stroke"
          :stroke-width="mark.strokeWidth"
          :stroke-opacity="mark.strokeOpacity"
          :stroke-linecap="mark.lineCap"
          :stroke-linejoin="mark.lineJoin"
          stroke-miterlimit="10"
          :data-layer="mark.role"
          :data-source-seq="mark.sourceSeq ?? undefined"
          :data-member-id="mark.kind === 'sector' ? mark.memberId : undefined"
        />
      </template>
    </g>
  </svg>
  <p v-if="result.error" role="status">{{ result.error }}</p>
</template>
