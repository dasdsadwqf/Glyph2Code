<script setup lang="ts">
import { computed } from 'vue'
import { editHistoryAggregateGeometry, type EditHistoryAggregateData } from './edit-history-aggregate'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ data: EditHistoryAggregateData }>()
const result = computed<{ geometry: ReturnType<typeof editHistoryAggregateGeometry> | null; error: string }>(previous => {
  try {
    return { geometry: editHistoryAggregateGeometry(props.data), error: '' }
  } catch (cause) {
    return { geometry: previous?.geometry ?? null, error: cause instanceof Error ? cause.message : String(cause) }
  }
})
const geometry = computed(() => result.value.geometry)
</script>

<template>
  <svg v-if="geometry" v-bind="$attrs" :viewBox="geometry.viewBox" role="img" aria-label="Edit history summary glyph"
    :data-input-kind="geometry.inputKind" :data-edit-history-stage="geometry.stage"
    :data-record-id="geometry.id ?? undefined" :data-state="geometry.state">
    <rect x="0" y="0" width="100%" height="100%" fill="white" data-layer="background" v-if="geometry.inputKind === 'display-proxy'" />
    <g v-if="geometry.cluster" data-layer="cluster">
      <circle :cx="geometry.cluster.x" :cy="geometry.cluster.y" :r="geometry.cluster.fillRadius ?? geometry.cluster.radius" :fill="geometry.cluster.fill" />
      <circle v-if="geometry.cluster.edge" :cx="geometry.cluster.x" :cy="geometry.cluster.y"
        :r="geometry.cluster.radius - geometry.cluster.edge.width / 2" fill="none"
        :stroke="geometry.cluster.edge.color" :stroke-width="geometry.cluster.edge.width" data-layer="cluster-edge" />
    </g>
    <g v-for="editor in geometry.editors" :key="editor.id" :data-editor-id="editor.id"
      :data-byte-delta="editor.byteDelta ?? undefined" :data-revision-count="editor.revisionCount ?? undefined"
      :data-edit-type="editor.editType ?? undefined">
      <circle v-if="editor.halo" :cx="editor.halo.x" :cy="editor.halo.y" :r="editor.halo.fillRadius ?? editor.halo.radius"
        :fill="editor.halo.fill" data-layer="revision-halo" />
      <circle v-if="editor.halo?.edge" :cx="editor.halo.x" :cy="editor.halo.y"
        :r="editor.halo.radius - editor.halo.edge.width / 2" fill="none"
        :stroke="editor.halo.edge.color" :stroke-width="editor.halo.edge.width" data-layer="halo-edge" />
      <g v-if="editor.representative" :transform="`translate(${editor.representative.x} ${editor.representative.y})`">
        <circle :r="editor.representative.fillRadius ?? editor.representative.radius" :fill="editor.representative.fill" data-layer="representative-revision" />
        <circle v-if="editor.representative.edge" :r="editor.representative.radius - editor.representative.edge.width / 2"
          fill="none" :stroke="editor.representative.edge.color" :stroke-width="editor.representative.edge.width"
          data-layer="representative-edge" />
        <g v-if="editor.icon" :transform="`scale(${editor.representative.radius})${editor.icon === 'cross' ? ' rotate(45)' : ''}`"
          stroke="white" stroke-width=".13" stroke-linecap="round" data-layer="edit-icon" :data-edit-icon="editor.icon">
          <path d="M -.36 0 H .36 M 0 -.36 V .36" />
        </g>
      </g>
    </g>
  </svg>
  <p v-if="result.error" role="status">{{ result.error }}</p>
</template>
