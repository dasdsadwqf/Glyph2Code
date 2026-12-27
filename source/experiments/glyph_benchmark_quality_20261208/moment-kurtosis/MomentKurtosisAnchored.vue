<script setup lang="ts">
import { computed } from 'vue'
import MomentSummaryGlyph from '../../../tools/glyph-review/glyph-reproduction/MomentSummaryGlyph.vue'
import type { MomentSummaryData } from '../../../tools/glyph-review/glyph-reproduction/moment-summary.ts'

type AnchoredData = Omit<MomentSummaryData, 'statistics'> & {
  statistics: Omit<MomentSummaryData['statistics'], 'sigma'>
  capRows: [number, number]
  capWidthPerUnit: number
}

const props = defineProps<{ data: AnchoredData }>()
const base = computed<MomentSummaryData>(() => ({
  ...props.data,
  statistics: { ...props.data.statistics, sigma: null },
  show: { ...props.data.show, kurtosis: false, sigma: false },
}))
const caps = computed(() => {
  const value = props.data.statistics.kurtosis
  if (value === null || Math.abs(value) < 1e-12) return []
  const { center, capRows, capWidthPerUnit } = props.data
  const width = Math.abs(value) * capWidthPerUnit
  const left = center - width / 2
  const right = center + width / 2
  return capRows.map((row, index) => {
    const inward = index === 0 ? 1 : -1
    const height = width * (value < 0 ? .5 : .7)
    const path = value < 0
      ? `M${left},${row}Q${center},${row - inward * height * .22} ${right},${row}Q${center},${row + inward * height * .1} ${left},${row}Z`
      : `M${left},${row}L${center},${row + inward * height}L${right},${row}M${left},${row}L${left + width * .3},${row}M${right - width * .3},${row}L${right},${row}`
    return { row, path, fill: value < 0 ? '#09032d' : 'none' }
  })
})
</script>

<template>
  <svg :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="超额峰度统计摘要">
    <MomentSummaryGlyph :data="base" width="100%" height="100%" />
    <path
      v-for="cap in caps"
      :key="cap.row"
      :d="cap.path"
      :fill="cap.fill"
      stroke="#09032d"
      :stroke-width="data.strokeWidth * 1.5"
      stroke-linejoin="round"
      :data-cap-row="cap.row"
      data-anchored-kurtosis
    />
  </svg>
</template>
