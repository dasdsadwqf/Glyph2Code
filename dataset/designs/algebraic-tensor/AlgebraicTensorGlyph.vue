<script setup lang="ts">
import { computed, useId } from 'vue'
import type { AlgebraicTensorData } from './algebraic-tensor'
import { prepareAlgebraicTensorRender, type PreparedAlgebraicTensorRender } from './algebraic-tensor-render'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ data: AlgebraicTensorData }>()
const clipId = `algebraic-tensor-frame-${useId()}`
const result = computed<{ snapshot: PreparedAlgebraicTensorRender | null; error: string }>(previous => {
  try {
    return { snapshot: prepareAlgebraicTensorRender(props.data), error: '' }
  } catch (error) {
    return { snapshot: previous?.snapshot ?? null, error: error instanceof Error ? error.message : String(error) }
  }
})
const geometry = computed(() => result.value.snapshot?.geometry)
const nativeHref = computed(() => result.value.snapshot?.nativeHref)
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
    :overflow="geometry.clipToFrame ? 'hidden' : 'visible'"
    role="img"
    aria-label="Algebraic tensor transformation glyph"
    :data-input-kind="geometry.inputKind"
    :data-state="geometry.state"
    :data-record-id="geometry.recordId ?? undefined"
    :data-display-id="geometry.displayId ?? undefined"
    :data-clip-to-frame="geometry.clipToFrame"
  >
    <title v-if="geometry.recordId">{{ geometry.recordId }}</title>
    <defs v-if="geometry.clipToFrame">
      <clipPath :id="clipId" clipPathUnits="userSpaceOnUse"><rect v-bind="geometry.bounds" /></clipPath>
    </defs>
    <rect v-bind="geometry.bounds" :fill="geometry.view.background" data-layer="background" />
    <g :clip-path="geometry.clipToFrame ? `url(#${clipId})` : undefined">
      <image
        v-if="nativeHref && geometry.rasterFrame"
        v-bind="geometry.rasterFrame"
        :href="nativeHref"
        :transform="matrix"
        preserveAspectRatio="none"
        data-layer="dynamic-surface"
      />
    </g>
  </svg>
  <p v-if="result.error" role="status">{{ result.error }}</p>
</template>
