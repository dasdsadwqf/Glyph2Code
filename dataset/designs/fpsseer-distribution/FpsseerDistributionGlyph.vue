<script setup lang="ts">
import { computed, useId } from 'vue'
import { fpsseerDistributionGeometry } from './fpsseer-distribution'
import type { FpsseerDistributionData, FpsseerDistributionGeometry } from './fpsseer-distribution'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ data: FpsseerDistributionData }>()
const clipId = 'fpsseer-distribution-frame-' + useId()

const result = computed<{ snapshot: FpsseerDistributionGeometry | null; error: string }>(previous => {
  try {
    return { snapshot: fpsseerDistributionGeometry(props.data), error: '' }
  } catch (error) {
    return { snapshot: previous?.snapshot ?? null, error: error instanceof Error ? error.message : String(error) }
  }
})
const snapshot = computed(() => result.value.snapshot)
const matrix = computed(() => {
  const transform = snapshot.value?.sourceViewport?.transform
  if (!transform) return undefined
  const [sx, sy, tx, ty] = transform
  return 'matrix(' + [sx, 0, 0, sy, tx, ty].join(' ') + ')'
})
</script>

<template>
  <svg
    v-if="snapshot"
    :class="$attrs.class"
    :viewBox="`0 0 ${snapshot.frame[0]} ${snapshot.frame[1]}`"
    overflow="hidden"
    role="img"
    :aria-label="snapshot.mode === 'absolute' ? 'FPSSeer absolute frame rate distribution' : 'FPSSeer cumulative frame rate distribution'"
    :data-input-kind="snapshot.inputKind"
    :data-mode="snapshot.mode"
    :data-state="snapshot.state"
    :data-record-id="snapshot.recordId ?? undefined"
    :data-sample-count="snapshot.sampleCount ?? undefined"
    :data-count-color="snapshot.countColor"
  >
    <defs v-if="snapshot.sourceViewport">
      <clipPath :id="clipId" clipPathUnits="userSpaceOnUse">
        <rect :width="snapshot.frame[0]" :height="snapshot.frame[1]" />
      </clipPath>
    </defs>
    <rect :width="snapshot.frame[0]" :height="snapshot.frame[1]" :fill="snapshot.style.background" data-layer="background" />
    <g :clip-path="snapshot.sourceViewport ? 'url(#' + clipId + ')' : undefined">
      <g :transform="matrix" data-layer="placement">
        <circle
          v-if="snapshot.baseFill"
          :cx="snapshot.layout.center[0]"
          :cy="snapshot.layout.center[1]"
          :r="snapshot.outerRadius"
          :fill="snapshot.baseFill"
          :stroke="snapshot.style.baseStroke"
          :stroke-width="snapshot.style.baseStrokeWidth"
          data-layer="base"
        />
        <polygon
          v-if="snapshot.polygon"
          :points="snapshot.polygon"
          :fill="snapshot.profileFill"
          :stroke="snapshot.style.profileStroke"
          :stroke-width="snapshot.style.profileWidth"
          stroke-linejoin="round"
          data-layer="profile"
        />
        <path
          v-else-if="snapshot.segments"
          :d="snapshot.segments"
          fill="none"
          :stroke="snapshot.style.profileStroke"
          :stroke-width="snapshot.style.profileWidth"
          stroke-linecap="round"
          stroke-linejoin="round"
          data-layer="partial-profile"
        />
      </g>
    </g>
  </svg>
  <p v-if="result.error" role="status">{{ result.error }}</p>
</template>
