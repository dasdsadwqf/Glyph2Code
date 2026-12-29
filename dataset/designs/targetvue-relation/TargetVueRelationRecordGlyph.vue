<script setup lang="ts">
import { computed, useId } from 'vue'
import {
  targetVueRelationGeometry, type TargetVueRelationGeometry, type TargetVueRelationRecordData,
} from './targetvue-relation-record'
import { targetVueLocalDisplayGeometry, type TargetVueLocalDisplay } from './targetvue-local-display'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ data: TargetVueRelationRecordData; publicationDisplay?: TargetVueLocalDisplay }>()
const uid = useId()
const arrowId = `targetvue-arrow-${uid}`
const clipId = `targetvue-frame-${uid}`

const result = computed<{ geometry: TargetVueRelationGeometry | null; error: string }>(previous => {
  try {
    return { geometry: targetVueRelationGeometry(props.data), error: '' }
  } catch (error) {
    return { geometry: previous?.geometry ?? null, error: error instanceof Error ? error.message : String(error) }
  }
})
const geometry = computed(() => result.value.geometry)
const publication = computed(() => {
  if (props.data.inputKind !== 'display-proxy' || !geometry.value?.clipToFrame) return null
  return props.publicationDisplay ? targetVueLocalDisplayGeometry(props.publicationDisplay) : null
})
const matrix = computed(() => {
  const transform = geometry.value?.transform
  if (!transform) return undefined
  const [sx, sy, tx, ty] = transform
  return `matrix(${sx} 0 0 ${sy} ${tx} ${ty})`
})
</script>

<template>
  <svg
    v-if="geometry"
    :class="['targetvue-relation', $attrs.class]"
    :viewBox="geometry.viewBox"
    :overflow="geometry.clipToFrame ? 'hidden' : undefined"
    role="img"
    :aria-label="geometry.focusId === null ? 'TargetVue user relationships' : `TargetVue User ${geometry.focusId} ’s relationships`"
    :data-input-kind="geometry.inputKind"
    :data-state="geometry.state"
    :data-record-id="geometry.recordId ?? undefined"
    :data-focus-id="geometry.focusId ?? undefined"
    :data-nodes-state="geometry.nodesState"
    :data-edges-state="geometry.edgesState"
    :data-node-count="geometry.nodeCount ?? undefined"
    :data-edge-count="geometry.edgeCount ?? undefined"
    :data-unknown-follower-count="geometry.unknownFollowerCount ?? undefined"
    :data-unknown-anomaly-count="geometry.unknownAnomalyCount ?? undefined"
    :data-clip-to-frame="geometry.clipToFrame"
  >
    <title v-if="geometry.recordId !== null || geometry.focusId !== null">{{ geometry.recordId ?? geometry.focusId }}</title>
    <defs v-if="geometry.clipToFrame || geometry.routes.length">
      <clipPath v-if="geometry.clipToFrame" :id="clipId" clipPathUnits="userSpaceOnUse">
        <rect v-bind="geometry.bounds" />
      </clipPath>
      <marker v-if="geometry.routes.length" :id="arrowId" viewBox="0 0 6 6" markerWidth="4" markerHeight="4"
        refX="6" refY="3" orient="auto">
        <path d="M0,0L6,3L0,6L2,3Z" :fill="geometry.style.edgeColor" />
      </marker>
    </defs>
    <rect v-bind="geometry.bounds" :fill="geometry.style.background" data-layer="background" />
    <g :clip-path="geometry.clipToFrame ? `url(#${clipId})` : undefined">
      <g :transform="matrix">
        <polyline v-for="(line, index) in publication?.underlay" :key="index"
          v-bind="line" data-publication-layer="grid" aria-hidden="true" />
        <circle v-for="node in geometry.circles" :key="node.id" :data-user="node.id"
          :cx="node.center[0]" :cy="node.center[1]" :r="node.radius" :fill="node.fill"
          :stroke="geometry.style.outlineColor" :stroke-opacity="node.outline" :stroke-width="geometry.style.outlineWidth" />
        <path v-for="route in geometry.routes" :key="JSON.stringify([route.source, route.target])" class="relation-route"
          :data-source="route.source" :data-target="route.target" :d="route.path" fill="none"
          :stroke="geometry.style.edgeColor" :stroke-width="geometry.style.edgeWidth" stroke-linecap="round"
          :marker-end="`url(#${arrowId})`" />
        <polyline v-if="publication?.overlayPath" v-bind="publication.overlayPath"
          data-publication-layer="route" aria-hidden="true" />
        <polygon v-if="publication?.overlayMark" v-bind="publication.overlayMark"
          data-publication-layer="mark" aria-hidden="true" />
      </g>
    </g>
  </svg>
  <p v-if="result.error" role="status">{{ result.error }}</p>
</template>
