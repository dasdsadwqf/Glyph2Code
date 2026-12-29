<script setup lang="ts">
import { computed } from 'vue'
import { nftracerStakeholderGeometry, type NFTracerInput } from './nftracer-stakeholders'

const props = defineProps<{ data: NFTracerInput }>()
const result = computed<{ geometry: ReturnType<typeof nftracerStakeholderGeometry> | null; error: string }>(previous => {
  try {
    return { geometry: nftracerStakeholderGeometry(props.data), error: '' }
  } catch (reason) {
    return { geometry: previous?.geometry ?? null, error: reason instanceof Error ? reason.message : String(reason) }
  }
})
const g = computed(() => result.value.geometry)
</script>

<template>
  <svg v-if="g" :viewBox="`0 0 ${g.frame.join(' ')}`" xmlns="http://www.w3.org/2000/svg" overflow="hidden"
    role="img" aria-label="NFTracer stakeholder co-occurrence glyph" :data-input-kind="g.inputKind"
    :data-source-key="g.sourceKey" :data-nftracer-variant="g.variant" :data-state="g.state"
    :data-total-count="g.totalCount" :data-count-radius="g.quantityRadius">
    <rect :width="g.frame[0]" :height="g.frame[1]" fill="white" data-nftracer-background />
    <path v-for="(shape, index) in g.shapes" :key="`${shape.layer}-${shape.stakeholder ?? index}`"
      :d="shape.d" :fill="shape.strokeWidth ? 'none' : shape.color"
      :stroke="shape.strokeWidth ? shape.color : shape.separatorWidth ? 'white' : undefined"
      :stroke-width="shape.strokeWidth || shape.separatorWidth || undefined"
      :stroke-linecap="shape.strokeWidth ? 'round' : undefined"
      :data-nftracer-layer="shape.layer" :data-stakeholder="shape.stakeholder"
      :data-count="shape.count" :data-correlation="shape.correlation" :data-sweep="shape.sweep" />
  </svg>
  <p v-if="result.error" role="status" data-nftracer-error>{{ result.error }}</p>
</template>
