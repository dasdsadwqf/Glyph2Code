<script setup lang="ts">
import { computed } from 'vue'
import { copeRecordGeometry, type CopeRecordData, type CopeRecordGeometry } from './cope-record'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ data: CopeRecordData }>()
const result = computed<{ snapshot: CopeRecordGeometry | null; error: string }>(previous => {
  try {
    return { snapshot: copeRecordGeometry(props.data), error: '' }
  } catch (error) {
    return { snapshot: previous?.snapshot ?? null, error: error instanceof Error ? error.message : String(error) }
  }
})
const snapshot = computed(() => result.value.snapshot)
const transform = computed(() => {
  if (!snapshot.value?.transform) return undefined
  const [sx, sy, tx, ty] = snapshot.value.transform
  return ['matrix(', [sx, 0, 0, sy, tx, ty].join(' '), ')'].join('')
})
</script>

<template>
  <svg
    v-if="snapshot"
    :class="$attrs.class"
    :viewBox="snapshot.viewBox"
    :overflow="snapshot.clipToFrame ? 'hidden' : 'visible'"
    role="img"
    aria-label="COPE raw data glyph"
    :data-input-kind="snapshot.inputKind"
    :data-state="snapshot.state"
    :data-record-id="snapshot.recordId ?? undefined"
    :data-series-state="snapshot.seriesState"
    :data-row-count="snapshot.rowCount ?? undefined"
    :data-radius="snapshot.radius ?? undefined"
    :data-darkness="snapshot.darkness ?? undefined"
    :data-ring-fraction="snapshot.ringFraction ?? undefined"
    :data-clip-to-frame="snapshot.clipToFrame"
  >
    <title v-if="snapshot.recordId !== null">{{ snapshot.label ?? snapshot.recordId }}</title>
    <rect v-bind="snapshot.bounds" :fill="snapshot.style.background" data-layer="background" />
    <g :transform="transform">
      <line
        v-if="snapshot.stem"
        :x1="snapshot.stem.x1" :y1="snapshot.stem.y1" :x2="snapshot.stem.x2" :y2="snapshot.stem.y2"
        :stroke="snapshot.style.stemColor" :stroke-width="snapshot.stem.width"
        data-layer="stem"
      />
      <template v-for="(bar, slot) in snapshot.bars" :key="slot">
        <rect
          v-if="bar.rect"
          v-bind="bar.rect" data-layer="bar" data-cope-bar :data-slot="slot" :data-row="bar.row"
          :data-time="bar.time ?? undefined" :data-range="bar.range ?? undefined" :data-width-state="bar.state"
        />
      </template>
      <circle
        v-if="snapshot.ring?.kind === 'circle'"
        :cx="snapshot.ring.cx" :cy="snapshot.ring.cy" :r="snapshot.ring.r"
        fill="none" :stroke="snapshot.style.ringColor" :stroke-width="snapshot.ring.width"
        data-layer="ring" data-cope-ring
      />
      <path
        v-else-if="snapshot.ring?.kind === 'arc'"
        :d="snapshot.ring.d" :fill="snapshot.style.ringColor" data-layer="ring" data-cope-ring
      />
      <circle v-if="snapshot.disk" v-bind="snapshot.disk" data-layer="disk" data-cope-disk />
    </g>
  </svg>
  <p v-if="result.error" role="status">{{ result.error }}</p>
</template>
