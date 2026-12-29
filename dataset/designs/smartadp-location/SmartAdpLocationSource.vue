<script setup lang="ts">
import { computed, useId } from 'vue'
import { annularPath } from '../_shared/smartadp'
import { membershipBand, radialSize } from '../_shared/smartadp-dashboard'

export type SlotState = 'member' | 'not-member' | 'highlight'
export type LocationRecord = { relativeCost: number; memberships: SlotState[] }
export type LocationDisplay = {
  frameSize: [number, number]
  center: [number, number]
  costScale: number
  backgroundColor: string
  slots: { start: number; end: number; width: number; rimOffset: number; color: string; dashTemplate: number; dashRotation: number }[]
  dashTemplates: string[]
  road: { path: string; placement: [number, number, number] }
  cross: { x1: number; y1: number; x2: number; y2: number; strokeWidth: number; color: string }[]
}

const props = defineProps<{ record: LocationRecord; display: LocationDisplay }>()
const clip = useId()
const radius = computed(() => radialSize(props.display.costScale, props.record.relativeCost))
const segments = computed(() => {
  const r = radius.value
  if (r <= 0) return []
  return props.display.slots.map((slot, index) => {
    const status = props.record.memberships[index]
    const [inner, outer] = membershipBand(r, { ...slot, visible: true, highlighted: status === 'highlight' })!
    const outlined = status === 'not-member'
    return {
      index, status,
      d: outlined ? props.display.dashTemplates[slot.dashTemplate] : annularPath(0, 0, outer, inner, slot.start, slot.end),
      transform: outlined ? `rotate(${slot.dashRotation}) scale(${r})` : undefined,
      fill: slot.color,
    }
  })
})
const roadTransform = computed(() => {
  const [x, y, k] = props.display.road.placement
  const r = radius.value
  return `translate(${x * r} ${y * r}) scale(${k * r})`
})
</script>

<template>
  <svg :viewBox="`0 0 ${display.frameSize.join(' ')}`" role="img" aria-label="SmartAdP location membership and cost glyph">
    <defs>
      <clipPath :id="clip"><circle :r="radius" /></clipPath>
    </defs>
    <g :transform="`translate(${display.center.join(' ')})`">
      <circle data-adp-location-cost :r="radius" :fill="display.backgroundColor" />
      <g :clip-path="`url(#${clip})`">
        <path data-adp-road-context :d="display.road.path" :transform="roadTransform" fill="white" fill-rule="evenodd" />
      </g>
      <line v-for="(line, i) in display.cross" :key="i" data-adp-cross
        :x1="line.x1 * radius" :y1="line.y1 * radius" :x2="line.x2 * radius" :y2="line.y2 * radius"
        :stroke="line.color" :stroke-width="line.strokeWidth * radius" />
      <path v-for="mark in segments" :key="mark.index" data-adp-membership :data-slot="mark.index"
        :data-state="mark.status" :d="mark.d" :fill="mark.fill" :transform="mark.transform" />
    </g>
  </svg>
</template>
