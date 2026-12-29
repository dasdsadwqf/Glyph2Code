<script setup lang="ts">
import { computed, useId } from 'vue'
import { projectiveNeedleGeometry } from './projective-needle'
import type { ProjectiveNeedleData, ProjectiveNeedleGeometry } from './projective-needle'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ data: ProjectiveNeedleData }>()
const clipId = 'projective-needle-frame-' + useId()

const result = computed<{ snapshot: ProjectiveNeedleGeometry | null; error: string }>(previous => {
  try {
    return { snapshot: projectiveNeedleGeometry(props.data), error: '' }
  } catch (error) {
    return { snapshot: previous?.snapshot ?? null, error: error instanceof Error ? error.message : String(error) }
  }
})
const snapshot = computed(() => result.value.snapshot)
const matrix = computed(() => {
  const transform = snapshot.value?.sourceViewport?.transform
  if (!transform) return undefined
  const [sx, sy, tx, ty] = transform
  return `matrix(${sx} 0 0 ${sy} ${tx} ${ty})`
})
</script>

<template>
  <svg
    v-if="snapshot"
    :class="$attrs.class"
    :viewBox="`0 0 ${snapshot.frame[0]} ${snapshot.frame[1]}`"
    overflow="hidden"
    role="img"
    aria-label="Puncture guidance"
    :data-input-kind="snapshot.inputKind"
    :data-provenance="snapshot.provenance"
    :data-variant="snapshot.variant"
    :data-record-id="snapshot.recordId ?? undefined"
    :data-display-id="snapshot.displayId ?? undefined"
    :data-angular-state="snapshot.angularState"
    :data-depth-state="snapshot.depthState"
    :data-angle-factor="snapshot.angleFactor ?? undefined"
    :data-depth-factor="snapshot.depthFactor ?? undefined"
    :data-overshoot-factor="snapshot.overshootFactor ?? undefined"
    :data-angular-overflow="snapshot.angularOverflow ?? undefined"
    :data-overshoot-overflow="snapshot.overshootOverflow ?? undefined"
  >
    <defs>
      <clipPath :id="clipId" clipPathUnits="userSpaceOnUse">
        <rect :width="snapshot.frame[0]" :height="snapshot.frame[1]" />
      </clipPath>
    </defs>
    <rect :width="snapshot.frame[0]" :height="snapshot.frame[1]" :fill="snapshot.style.background" data-layer="background" />
    <g :clip-path="`url(#${clipId})`">
      <g :transform="matrix" data-layer="placement">
        <g v-for="layer in snapshot.layers" :key="layer.layer" :data-layer="layer.layer">
          <component :is="mark.tag" v-for="(mark, i) in layer.marks" :key="i" v-bind="mark.attrs" />
        </g>
      </g>
    </g>
  </svg>
  <p v-if="result.error" class="projective-needle-glyph-error" role="alert">{{ result.error }}</p>
</template>
