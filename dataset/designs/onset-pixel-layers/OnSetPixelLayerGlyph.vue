<script setup lang="ts">
import { computed } from 'vue'
import { onSetPixelLayerGeometry, type OnSetPixelLayerInput } from '../_shared/onset-pixel-layers'

const props = defineProps<{ data: OnSetPixelLayerInput }>()
const result = computed<{ layer: ReturnType<typeof onSetPixelLayerGeometry> | null; error: string }>(previous => {
  try {
    return {layer:onSetPixelLayerGeometry(props.data),error:''}
  } catch (reason) {
    return {layer:previous?.layer ?? null,error:reason instanceof Error ? reason.message : String(reason)}
  }
})
const g = computed(() => result.value.layer)
</script>

<template>
  <svg v-if="g" :viewBox="`0 0 ${g.frame.join(' ')}`" xmlns="http://www.w3.org/2000/svg" overflow="hidden"
    role="img" aria-label="OnSet set membership grid glyph" :data-source-key="g.sourceKey" :data-input-kind="g.inputKind"
    :data-onset-state="g.state" :data-operation="g.operation" :data-operand-count="g.operandCount"
    :data-present-count="g.presentCount" :data-printed-count="g.printedPresentCount">
    <desc v-if="g.focusedLabel">{{ g.focusedLabel }}</desc>
    <rect :width="g.frame[0]" :height="g.frame[1]" :fill="g.background" data-onset-background />
    <rect v-if="g.border" :x="g.border.x" :y="g.border.y" :width="g.border.width" :height="g.border.height"
      fill="none" :stroke="g.border.stroke" :stroke-width="g.border.lineWidth" data-onset-border />
    <rect v-for="cell in g.cells" :key="`${cell.row}-${cell.column}`"
      :x="cell.x" :y="cell.y" :width="cell.width" :height="cell.height" :fill="cell.visible ? cell.fill : 'none'"
      data-onset-cell :data-row="cell.row" :data-column="cell.column"
      :data-present="cell.present ?? 'unknown'" :data-level="cell.level ?? 'unknown'"
      :data-highlighted="cell.highlighted" />
  </svg>
  <p v-if="result.error" role="status" data-onset-error>{{ result.error }}</p>
</template>
