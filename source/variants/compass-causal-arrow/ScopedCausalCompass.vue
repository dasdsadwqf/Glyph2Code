<script setup lang="ts">
import { computed } from 'vue'
import { causalTriangle } from '../../components/compass-causal'

type Pair = [number, number]
type Direction = 'outbound' | 'inbound'
type ArcRecord = { bearing: number; outboundOpacity: number; inboundOpacity: number | null }
type CellRecord = { outbound: boolean; inbound: boolean }
type Paint = { color: string; width: number }
type Arrow = { points: Pair[]; color: string }
type Guide = Paint & { points: Pair[]; dash: string }
type ArrowStyle = {
  kind: 'arrow'; frame: Pair; circle: Paint & { center: Pair; radius: number; fill: string };
  sampleBearing: number; outbound: Arrow; inbound: Arrow; inactiveInbound: Guide[];
}
type CellStyle = {
  kind: 'cell'; frame: Pair; halves: (Paint & { direction: Direction; origin: Pair; size: number })[];
}
const props = defineProps<{ record: ArcRecord | CellRecord; options: ArrowStyle | CellStyle }>()
const points = (value: Pair[]) => value.map(point => point.join(',')).join(' ')
const arrow = computed(() =>
  props.options.kind === 'arrow' && 'bearing' in props.record
    ? { style: props.options, record: props.record }
    : null,
)
const cell = computed(() =>
  props.options.kind === 'cell' && 'outbound' in props.record
    ? { style: props.options, record: props.record }
    : null,
)
</script>

<template>
  <svg :viewBox="`0 0 ${options.frame.join(' ')}`" role="img" aria-label="Compass causal relations">
    <template v-if="arrow">
      <circle data-ring="" :cx="arrow.style.circle.center[0]" :cy="arrow.style.circle.center[1]" :r="arrow.style.circle.radius"
        :fill="arrow.style.circle.fill" :stroke="arrow.style.circle.color" :stroke-width="arrow.style.circle.width" />
      <g data-bearing="" :transform="`rotate(${arrow.record.bearing-arrow.style.sampleBearing} ${arrow.style.circle.center.join(' ')})`">
        <polygon data-arrow="outbound" :points="points(arrow.style.outbound.points)" :fill="arrow.style.outbound.color"
          :fill-opacity="arrow.record.outboundOpacity" />
        <polygon v-if="arrow.record.inboundOpacity !== null" data-arrow="inbound"
          :points="points(arrow.style.inbound.points)" :fill="arrow.style.inbound.color"
          :fill-opacity="arrow.record.inboundOpacity" />
        <template v-else>
          <polyline v-for="(path, index) in arrow.style.inactiveInbound" :key="index" data-inactive-guide=""
            :points="points(path.points)" fill="none" :stroke="path.color"
            :stroke-width="path.width" :stroke-dasharray="path.dash || undefined" />
        </template>
      </g>
    </template>
    <template v-if="cell">
      <polygon v-for="half in cell.style.halves" :key="half.direction" :data-cell-half="half.direction"
        :points="points(causalTriangle(half.origin, half.size, half.direction))"
        :fill="cell.record[half.direction] ? half.color : 'none'" :stroke="half.color" :stroke-width="half.width" />
    </template>
  </svg>
</template>
