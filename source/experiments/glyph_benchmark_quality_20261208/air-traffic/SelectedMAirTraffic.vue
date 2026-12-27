<script setup lang="ts">
import { computed, useId } from 'vue'
import { airTrafficGeometry, type AirTrafficData } from '../../../tools/glyph-review/glyph-reproduction/airTraffic'

type AngleBand = [start: number, span: number]
const props = defineProps<{
  data: AirTrafficData
  record: { current: AngleBand; potential: AngleBand; rocdConflict: AngleBand }
}>()

const hatchId = useId()
const selectedId = useId()
const dial = computed(() => props.data.rocd!)
const selected = computed(() => dial.value.selected!)
const labelAnchors = [[70, 34, 55], [132, 58, -79], [179, 76, -40],
                      [180, 100, -23], [180, 122, -5], [177, 141, 18]]

function displayValue(angle: number) {
  const ticks = dial.value.ticks
  const right = ticks.findIndex(tick => tick.angle >= angle)
  if (right <= 0) throw new RangeError('ROCD conflict endpoint outside the drawn scale')
  const a = ticks[right - 1]
  const b = ticks[right]
  return a.value + (angle - a.angle) * (b.value - a.value) / (b.angle - a.angle)
}

const geometry = computed(() => {
  const [start, span] = props.record.rocdConflict
  return airTrafficGeometry({
    ...props.data,
    headingBands: (['current', 'potential'] as const).map((field, index) => ({
      ...props.data.headingBands[index],
      start: props.record[field][0],
      span: props.record[field][1],
    })),
    rocd: { ...dial.value, bands: [{ range: [displayValue(start - 90), displayValue(start + span - 90)], color: '#46f0f0' }] },
  })
})
</script>

<template>
  <svg :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="ATL-Viz conflict zones for selected aircraft M">
    <defs>
      <pattern :id="hatchId" data-potential-texture patternUnits="userSpaceOnUse" width="6.16" height="6.16" x=".75" y=".25">
        <rect width="6.16" height="6.16" fill="#e7dddd" />
        <path d="M -3.08 3.08 L 3.08 -3.08 M 0 6.16 L 6.16 0 M 3.08 9.24 L 9.24 3.08 M -3.08 3.08 L 3.08 9.24 M 0 0 L 6.16 6.16 M 3.08 -3.08 L 9.24 3.08"
              fill="none" stroke="#9e8585" stroke-width="1.05" />
      </pattern>
      <pattern :id="selectedId" patternUnits="userSpaceOnUse" width="6.4" height="6.4" x="1.1" y=".5">
        <rect width="6.4" height="6.4" :fill="selected.color" />
        <path d="M 1.6 0 V 3.2 M 0 1.6 H 3.2 M 4.8 3.2 V 6.4 M 3.2 4.8 H 6.4" stroke="white" stroke-width=".8" />
      </pattern>
    </defs>
    <rect :width="data.frame[0]" :height="data.frame[1]" :fill="data.background" />
    <path v-for="(band, index) in geometry.headingBands" :key="index" :data-conflict="index === 0 ? 'current' : 'potential'"
          :d="band.path" :fill="band.pattern ? `url(#${hatchId})` : band.color"
          :stroke="band.pattern ? '#a28b8b' : '#b3767e'" stroke-width="1" />
    <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.radius" fill="none"
            :stroke="data.rim" :stroke-width="data.rimWidth" />
    <path data-fixed-face :d="geometry.rocdLimits" fill="#86888a" stroke="#111" :stroke-width="dial.width" />
    <path v-for="band in geometry.rocdBands" :key="band.path" data-conflict="rocdConflict" :d="band.path"
          :fill="band.color" fill-opacity=".4" :stroke="band.color" stroke-width=".8" stroke-opacity=".75" />
    <path data-fixed-zero :d="geometry.rocdZero" fill="none" stroke="#111" :stroke-width="dial.width" />
    <path data-fixed-selection :d="geometry.selected" :fill="`url(#${selectedId})`" stroke="red" :stroke-width="dial.width" />
    <circle :cx="data.center[0]" :cy="data.center[1]" :r="dial.radius" fill="none" stroke="#111" stroke-width=".9" />
    <text v-for="(tick, index) in geometry.labels" :key="tick.value" :x="labelAnchors[index][0]" :y="labelAnchors[index][1]"
          :transform="`rotate(${labelAnchors[index][2]} ${labelAnchors[index][0]} ${labelAnchors[index][1]})`"
          font-family="Arial, sans-serif" :font-size="dial.fontSize" fill="#111">{{ tick.text }}</text>
    <text :x="selected.labelAt[0]" :y="selected.labelAt[1]" :font-size="selected.fontSize"
          font-family="Arial, sans-serif" fill="#111">{{ selected.label }}</text>
  </svg>
</template>
