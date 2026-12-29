<script setup lang="ts">
import { computed, useId } from 'vue'
import { textFlowEventGeometry, type TextFlowEventData, type TextFlowEventGeometry } from './textflow-event'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ data: TextFlowEventData }>()
const clipId = `textflow-event-frame-${useId()}`
const result = computed<{ snapshot: TextFlowEventGeometry | null; error: string }>(previous => {
  try {
    return { snapshot: textFlowEventGeometry(props.data), error: '' }
  } catch (error) {
    return { snapshot: previous?.snapshot ?? null, error: error instanceof Error ? error.message : String(error) }
  }
})
const snapshot = computed(() => result.value.snapshot)
const matrix = computed(() => {
  if (!snapshot.value?.transform) return undefined
  const [sx, sy, tx, ty] = snapshot.value.transform
  return `matrix(${sx} 0 0 ${sy} ${tx} ${ty})`
})
</script>

<template>
  <svg
    v-if="snapshot"
    :class="$attrs.class"
    :viewBox="snapshot.viewBox"
    :overflow="snapshot.clipToFrame ? 'hidden' : 'visible'"
    role="img"
    aria-label="TextFlow topic event glyph"
    :data-input-kind="snapshot.inputKind"
    :data-state="snapshot.state"
    :data-event-kind="snapshot.eventKind ?? undefined"
    :data-record-id="snapshot.recordId ?? undefined"
    :data-before-count="snapshot.beforeCount ?? undefined"
    :data-after-count="snapshot.afterCount ?? undefined"
    :data-importance="snapshot.importance ?? undefined"
    :data-scale="snapshot.scale ?? undefined"
    :data-clip-to-frame="snapshot.clipToFrame"
  >
    <title v-if="snapshot.recordId !== null">{{ snapshot.recordId }}</title>
    <defs v-if="snapshot.clipToFrame">
      <clipPath :id="clipId" clipPathUnits="userSpaceOnUse">
        <rect v-bind="snapshot.bounds" />
      </clipPath>
    </defs>
    <rect v-bind="snapshot.bounds" :fill="snapshot.style.background" data-layer="background" />
    <g :clip-path="snapshot.clipToFrame ? `url(#${clipId})` : undefined">
      <g :transform="matrix" data-layer="placement">
        <ellipse
          v-if="snapshot.ellipse"
          :cx="snapshot.ellipse.cx"
          :cy="snapshot.ellipse.cy"
          :rx="snapshot.ellipse.rx"
          :ry="snapshot.ellipse.ry"
          :fill="snapshot.ellipse.fill"
          :stroke="snapshot.ellipse.stroke"
          :stroke-width="snapshot.ellipse.width"
          :data-layer="snapshot.eventKind"
        />
        <polyline
          v-for="(branch, index) in snapshot.branches"
          :key="index"
          :points="branch.points.map(point => point.join(',')).join(' ')"
          :stroke="branch.stroke"
          :stroke-width="branch.width"
          fill="none"
          stroke-linecap="round"
          stroke-linejoin="round"
          data-layer="branch"
        />
      </g>
    </g>
  </svg>
  <p v-if="result.error" role="status">{{ result.error }}</p>
</template>
