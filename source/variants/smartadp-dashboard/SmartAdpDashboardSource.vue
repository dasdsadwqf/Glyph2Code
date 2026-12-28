<script setup lang="ts">
import { computed } from 'vue'
import SmartAdpDashboardGlyph from '../../components/SmartAdpDashboardGlyph.vue'
import type { SmartAdpDashboard } from '../../components/smartadp-dashboard'

type SpeedRange = Pick<NonNullable<SmartAdpDashboard['speedRange']>, 'range' | 'quartiles'>
export type DashboardRecord = Pick<SmartAdpDashboard, 'relativeCost' | 'speed' | 'weekdayReach' | 'weekendReach'> & {
  poiValues: number[]
  speedSpread?: [number, number, number, number]
}
export type DashboardDisplay = Omit<SmartAdpDashboard, keyof DashboardRecord | 'pointsOfInterest' | 'speedRange'> & {
  fixedPOISlots: Pick<SmartAdpDashboard['pointsOfInterest'][number], 'angle' | 'distance'>[]
  speedRangeStyle: Omit<NonNullable<SmartAdpDashboard['speedRange']>, keyof SpeedRange>
  speedLabels: { text: string; x: number; y: number; angle: number; size: number; color: string }[]
}

const props = defineProps<{ record: DashboardRecord; display: DashboardDisplay }>()
const spread = computed<SpeedRange | undefined>(() => {
  if (!props.record.speedSpread) return undefined
  const [maximum, third, first, minimum] = props.record.speedSpread
  return { range: [minimum, maximum], quartiles: [first, third] }
})
const data = computed<SmartAdpDashboard>(() => ({
  ...props.display,
  ...props.record,
  pointsOfInterest: props.display.fixedPOISlots.map((slot, i) => ({ ...slot, value: props.record.poiValues[i] })),
  speedRange: spread.value && { ...props.display.speedRangeStyle, ...spread.value },
}))
</script>

<template>
  <svg :viewBox="`0 0 ${display.frameSize.join(' ')}`" role="img" aria-label="SmartAdP 单方案仪表 glyph">
    <SmartAdpDashboardGlyph :data="data" width="100%" height="100%" />
    <g :transform="`translate(${display.center.join(' ')})`" aria-label="速度刻度">
      <text v-for="label in display.speedLabels" :key="label.text" data-adp-speed-label
        :transform="`translate(${label.x} ${label.y}) rotate(${label.angle})`"
        x="0" y="0" :fill="label.color" font-family="Arial, sans-serif" :font-size="label.size">{{ label.text }}</text>
    </g>
  </svg>
</template>
