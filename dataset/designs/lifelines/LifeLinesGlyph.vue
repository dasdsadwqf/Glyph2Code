<script setup lang="ts">
import { computed, useId } from 'vue'
import type { LifeLinesData } from './lifelines'
import { prepareLifeLinesRender, type PreparedLifeLinesRender } from './lifelines-render'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ data: LifeLinesData }>()
const clipId = `lifelines-frame-${useId()}`

const result = computed<{ snapshot: PreparedLifeLinesRender | null; error: string }>(previous => {
  try {
    return { snapshot: prepareLifeLinesRender(props.data), error: '' }
  } catch (error) {
    return { snapshot: previous?.snapshot ?? null, error: error instanceof Error ? error.message : String(error) }
  }
})
const snapshot = computed(() => result.value.snapshot?.geometry)
const nativeHref = computed(() => result.value.snapshot?.nativeHref)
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
    aria-label="LifeLines dated event glyph"
    :data-input-kind="snapshot.inputKind"
    :data-state="snapshot.state"
    :data-record-id="snapshot.recordId ?? undefined"
    :data-events-state="snapshot.eventsState"
    :data-event-count="snapshot.eventCount ?? undefined"
    :data-unknown-event-count="snapshot.unknownEventCount ?? undefined"
    :data-clip-to-frame="snapshot.clipToFrame"
    :data-sampling="snapshot.sampling === 'native-grid' ? snapshot.sampling : undefined"
  >
    <title v-if="snapshot.recordId !== null">{{ snapshot.label ?? snapshot.recordId }}</title>
    <defs v-if="snapshot.clipToFrame">
      <clipPath :id="clipId" clipPathUnits="userSpaceOnUse"><rect v-bind="snapshot.bounds" /></clipPath>
    </defs>
    <rect v-bind="snapshot.bounds" :fill="snapshot.style.background" data-layer="background" />
    <g :clip-path="snapshot.clipToFrame ? `url(#${clipId})` : undefined">
      <g :transform="matrix" data-layer="events">
        <image
          v-if="nativeHref && snapshot.nativeRasterFrame" v-bind="snapshot.nativeRasterFrame"
          :href="nativeHref" preserveAspectRatio="none" data-layer="native-grid"
        />
        <template v-else-if="snapshot.sampling === 'vector'">
          <rect
            v-for="(rect, index) in snapshot.rects"
            :key="rect.id ?? index"
            :x="rect.x" :y="rect.y" :width="rect.width" :height="rect.height" :fill="rect.color"
            data-layer="event"
            :data-event-id="rect.id ?? undefined"
            :data-duration-days="rect.durationDays ?? undefined"
            :data-point="rect.point ?? undefined"
          >
            <title v-if="rect.label !== undefined">{{ rect.label }}</title>
          </rect>
        </template>
      </g>
    </g>
  </svg>
  <p v-if="result.error" role="status">{{ result.error }}</p>
</template>
