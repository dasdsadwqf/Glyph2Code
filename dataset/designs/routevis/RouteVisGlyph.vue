<script setup lang="ts">
import { computed } from 'vue'
import { routeVisGeometry, type RouteVisData } from './routevis'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ data: RouteVisData }>()
const result = computed<{ snapshot: ReturnType<typeof routeVisGeometry> | null; error: string }>(previous => {
  try {
    return { snapshot: routeVisGeometry(props.data), error: '' }
  } catch (error) {
    return { snapshot: previous?.snapshot ?? null, error: error instanceof Error ? error.message : String(error) }
  }
})
</script>

<template>
  <svg
    v-if="result.snapshot"
    v-bind="$attrs"
    :viewBox="result.snapshot.viewBox"
    role="img"
    aria-label="RouteVis daily trajectory glyph"
    :data-input-kind="result.snapshot.inputKind"
    :data-routevis-mode="result.snapshot.mode"
    :data-routevis-state="result.snapshot.state"
  >
    <title v-if="result.snapshot.title !== null">{{ result.snapshot.title }}</title>
    <rect
      :x="result.snapshot.frame[0]"
      :y="result.snapshot.frame[1]"
      :width="result.snapshot.frame[2]"
      :height="result.snapshot.frame[3]"
      :fill="result.snapshot.background"
    />
    <component
      :is="layer.kind"
      v-for="layer in result.snapshot.layers"
      :key="layer.id"
      v-bind="layer.attrs"
      :data-routevis-layer="layer.role"
      :data-routevis-id="layer.id"
    />
  </svg>
  <p v-if="result.error" role="status" v-bind="result.snapshot ? {} : $attrs">{{ result.error }}</p>
</template>
