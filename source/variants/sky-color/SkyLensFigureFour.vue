<script setup lang="ts">
import { computed } from 'vue'
import { polar } from '../../components/smartadp'

export type Point = [number, number]
export type RGB = [number, number, number]
export type Display = {
  kind: 'color' | 'radius' | 'star'
  frame: [number, number, number, number]
  center: Point
  maximumRadius: number
  core: { center: Point; radius: number; width: number; ramp: [RGB, RGB, RGB] }
  slots: { angle: number; center: Point; color?: string }[]
  palette?: string[]
  width: number
  polygonColor?: string
  guideColor?: string
  guideWidth?: number
  guideDash?: number
}
export type Record = { attributes: number[]; dominatingScore: number }

const props = defineProps<{ record: Record; display: Display }>()

const scoreColor = computed(() => {
  const score = props.record.dominatingScore
  const low = score < .5 ? 0 : 1
  const t = 2 * score - low
  const a = props.display.core.ramp[low]!
  const b = props.display.core.ramp[low + 1]!
  return 'rgb(' + a.map((value, i) => Math.round(value + (b[i]! - value) * t)).join(',') + ')'
})

const tipPositions = computed(() => props.display.slots.map(({ angle, center }, i) =>
  polar(...center, props.record.attributes[i]! * props.display.maximumRadius, angle)))

const sectors = computed(() => props.display.slots.map(({ center, angle, color }, i) => {
  const { kind, core, maximumRadius, palette } = props.display
  const value = props.record.attributes[i]!
  const radius = kind === 'radius' ? core.radius + (maximumRadius - core.radius) * value : maximumRadius
  const first = polar(...center, radius, angle)
  const last = polar(...center, radius, angle + 36)
  return {
    path: `M ${center.join(' ')} L ${first.x} ${first.y} A ${radius} ${radius} 0 0 1 ${last.x} ${last.y} Z`,
    color: kind === 'radius' ? color : palette![value],
  }
}))
</script>

<template>
  <svg :width="display.frame[2]" :height="display.frame[3]" :viewBox="display.frame.join(' ')"
       role="img" aria-label="SkyLens skyline point glyph, Figure 4">
    <g v-if="display.kind === 'star'">
      <line v-for="(tip, i) in tipPositions" :key="i" :data-slot="i"
            :x1="display.center[0]" :y1="display.center[1]" :x2="tip.x" :y2="tip.y"
            :stroke="display.guideColor" :stroke-width="display.guideWidth"
            :stroke-dasharray="`${display.guideDash} ${display.guideDash}`" stroke-linecap="round" />
      <polygon data-star :points="tipPositions.map(({ x, y }) => `${x},${y}`).join(' ')"
               fill="none" :stroke="display.polygonColor" :stroke-width="display.width" stroke-linejoin="round" />
    </g>
    <g v-else>
      <path v-for="(sector, i) in sectors" :key="i" :data-slot="i" :d="sector.path"
            :fill="sector.color" stroke="white" :stroke-width="display.width" />
    </g>
    <circle data-score :cx="display.core.center[0]" :cy="display.core.center[1]" :r="display.core.radius"
            :fill="display.kind === 'star' ? 'none' : scoreColor"
            :stroke="display.kind === 'star' ? scoreColor : 'white'" :stroke-width="display.core.width" />
  </svg>
</template>
