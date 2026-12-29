<script setup lang="ts">
import { computed, useId } from 'vue'
import { forvizorFormationGeometry, type ForVizorFormationData, type ForVizorFormationGeometry } from './forvizor-formation'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ data: ForVizorFormationData }>()
const clipId = `forvizor-formation-frame-${useId()}`
const result = computed<{ snapshot: ForVizorFormationGeometry | null; error: string }>(previous => {
  try {
    return { snapshot: forvizorFormationGeometry(props.data), error: '' }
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
    aria-label="ForVizor formation glyph"
    :data-input-kind="snapshot.inputKind"
    :data-state="snapshot.state"
    :data-record-id="snapshot.recordId ?? undefined"
    :data-team="snapshot.team ?? undefined"
    :data-team-known="snapshot.teamKnown"
    :data-players-state="snapshot.playersState"
    :data-boundary-state="snapshot.boundaryState"
    :data-player-count="snapshot.playerCount ?? undefined"
    :data-known-position-count="snapshot.knownPositionCount"
    :data-clip-to-frame="snapshot.clipToFrame"
  >
    <defs v-if="snapshot.clipToFrame">
      <clipPath :id="clipId" clipPathUnits="userSpaceOnUse">
        <rect v-bind="snapshot.bounds" />
      </clipPath>
    </defs>
    <rect v-bind="snapshot.bounds" :fill="snapshot.background" data-layer="background" />
    <g :clip-path="snapshot.clipToFrame ? `url(#${clipId})` : undefined">
      <g :transform="matrix" data-layer="placement">
        <polygon
          v-if="snapshot.boundary"
          :points="snapshot.boundary.points.map(point => point.join(',')).join(' ')"
          :fill="snapshot.style.outlineFill"
          :stroke="snapshot.style.outlineStroke"
          :stroke-width="snapshot.style.outlineWidth"
          stroke-linejoin="round"
          data-layer="formation-outline"
          :data-player-ids="JSON.stringify(snapshot.boundary.playerIds)"
        />
        <circle
          v-for="node in snapshot.nodes"
          :key="node.id"
          :cx="node.cx"
          :cy="node.cy"
          :r="snapshot.style.nodeRadius"
          :fill="snapshot.style.nodeFill"
          data-layer="player"
          :data-player-id="node.id"
        />
      </g>
    </g>
  </svg>
  <p v-if="result.error" role="status">{{ result.error }}</p>
</template>
