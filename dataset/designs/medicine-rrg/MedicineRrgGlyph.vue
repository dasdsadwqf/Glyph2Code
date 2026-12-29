<script setup lang="ts">
import { computed, useId } from 'vue'
import { medicineRrgGeometry, type MedicineRrgData, type MedicineRrgGeometry } from './medicine-rrg'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ data: MedicineRrgData }>()
const clipId = `medicine-rrg-frame-${useId()}`
const result = computed<{ snapshot: MedicineRrgGeometry | null; error: string }>(previous => {
  try {
    return { snapshot: medicineRrgGeometry(props.data), error: '' }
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
    aria-label="Medicine Prescription row relationship glyph"
    :data-input-kind="snapshot.inputKind"
    :data-state="snapshot.state"
    :data-record-id="snapshot.recordId ?? undefined"
    :data-focus-role="snapshot.focus?.role"
    :data-focus-id="snapshot.focus?.id"
    :data-strong="snapshot.strong ?? undefined"
    :data-unique-prescription-count="snapshot.uniquePrescriptionCount ?? undefined"
    :data-clip-to-frame="snapshot.clipToFrame"
  >
    <title v-if="snapshot.recordId !== null">{{ snapshot.recordId }}</title>
    <defs v-if="snapshot.clipToFrame">
      <clipPath :id="clipId" clipPathUnits="userSpaceOnUse"><rect v-bind="snapshot.bounds" /></clipPath>
    </defs>
    <rect v-bind="snapshot.bounds" :fill="snapshot.style.background" data-layer="background" />
    <g :clip-path="snapshot.clipToFrame ? `url(#${clipId})` : undefined">
      <g :transform="matrix" data-layer="relations">
        <template v-for="(cell, slot) in snapshot.cells" :key="cell.role">
          <rect
            v-if="cell.rect"
            v-bind="cell.rect"
            :fill="cell.fill"
            :stroke="cell.stroke"
            :stroke-width="snapshot.style.cellStrokeWidth"
            stroke-linejoin="round"
            data-layer="cell"
            :data-slot="slot"
            :data-role="cell.role"
            :data-state="cell.state"
            :data-fraction="cell.fraction ?? undefined"
            :data-related-count="cell.relatedCount ?? undefined"
            :data-selected-count="cell.selectedCount ?? undefined"
          />
        </template>
        <rect
          v-if="snapshot.strongRect"
          v-bind="snapshot.strongRect"
          fill="none"
          :stroke="snapshot.style.strongStrokeColor"
          :stroke-width="snapshot.style.strongStrokeWidth"
          stroke-linejoin="round"
          data-layer="strong-border"
        />
      </g>
    </g>
  </svg>
  <p v-if="result.error" role="status">{{ result.error }}</p>
</template>
