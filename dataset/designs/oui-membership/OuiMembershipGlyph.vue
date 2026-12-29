<script setup lang="ts">
import { computed, useId } from 'vue'
import { ouiMembershipGeometry, type OuiMembershipData, type OuiMembershipGeometry } from './oui-membership'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ data: OuiMembershipData }>()
const clipId = `oui-membership-frame-${useId()}`
const result = computed<{ snapshot: OuiMembershipGeometry | null; error: string }>(previous => {
  try {
    return { snapshot: ouiMembershipGeometry(props.data), error: '' }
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
    aria-label="Oui algorithm combination glyph"
    :data-input-kind="snapshot.inputKind"
    :data-state="snapshot.state"
    :data-record-id="snapshot.recordId ?? undefined"
    :data-member-count="snapshot.memberCount ?? undefined"
    :data-clip-to-frame="snapshot.clipToFrame"
  >
    <defs v-if="snapshot.clipToFrame">
      <clipPath :id="clipId" clipPathUnits="userSpaceOnUse">
        <rect v-bind="snapshot.bounds" />
      </clipPath>
    </defs>
    <rect v-bind="snapshot.bounds" :fill="snapshot.style.background" data-layer="background" />
    <g :clip-path="snapshot.clipToFrame ? `url(#${clipId})` : undefined">
      <g :transform="matrix" data-layer="placement">
        <circle
          v-for="dot in snapshot.dots"
          :key="dot.algorithmId"
          :cx="dot.cx"
          :cy="dot.cy"
          :r="dot.radius"
          :fill="dot.fill"
          :stroke="dot.stroke"
          :stroke-width="dot.strokeWidth"
          data-layer="algorithm-dot"
          :data-algorithm-id="dot.algorithmId"
          :data-member="dot.isMember"
        />
      </g>
    </g>
  </svg>
  <p v-if="result.error" role="status">{{ result.error }}</p>
</template>
