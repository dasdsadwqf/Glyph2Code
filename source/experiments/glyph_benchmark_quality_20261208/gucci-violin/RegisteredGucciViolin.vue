<script setup lang="ts">
import { computed, useId } from 'vue'
import encoding from '../../../tools/glyph-review/glyph-reproduction/gucci-encoding.json'

const props = defineProps<{ series: readonly (readonly number[])[]; planeColors: readonly string[] }>()
const id = useId()
const palette = encoding.palette.map(color => [1, 3, 5].map(index => parseInt(color.slice(index, index + 2), 16)))

function valueColor(value: number) {
  const position = value * (palette.length - 1)
  const index = Math.min(Math.floor(position), palette.length - 2)
  const rgb = palette[index].map((left, channel) => Math.round(
    left + (palette[index + 1][channel] - left) * (position - index),
  ))
  return '#' + rgb.map(channel => channel.toString(16).padStart(2, '0')).join('')
}

const arms = computed(() => props.series.map((series, index) => {
  const samples = series.map((value, time) => ({ x: 25 + 5 * time, half: 4.5 + 3 * value, color: valueColor(value) }))
  const points = [{ ...samples[0], x: 18 }, ...samples, { ...samples.at(-1)!, x: 114 }]
  const along = (side: number, offset: number) => points.map(({ x, half }) => `${x} ${side * (half + offset)}`)
  return {
    name: encoding.planes[index].name,
    planeColor: props.planeColors[index],
    angle: -60 + index * 60,
    fill: `M${along(-1, 0).join(' L')} L${along(1, 0).reverse().join(' L')} Z`,
    edge: `M${along(-1, 2.5).join(' L')} M${along(1, 2.5).join(' L')}`,
    stops: samples.map(sample => sample.color),
  }
}))
</script>

<template>
  <svg viewBox="-116 -116 232 232" role="img" aria-label="GUCCI six-plane time-series violin">
    <defs>
      <linearGradient v-for="(arm, i) in arms" :id="`${id}-${i}`" :key="i" gradientUnits="userSpaceOnUse"
                      x1="25" x2="110" y1="0" y2="0" :data-gucci-gradient="i">
        <stop v-for="(color, time) in arm.stops" :key="time" :offset="time/17" :stop-color="color" />
      </linearGradient>
    </defs>
    <g v-for="(arm, i) in arms" :key="i" :transform="`rotate(${arm.angle})`" :data-gucci-arm="i">
      <title>{{ arm.name }}</title>
      <path :d="arm.fill" :fill="`url(#${id}-${i})`" data-gucci-core />
      <path :d="arm.edge" fill="none" stroke="#1a1715" stroke-width="6"
            stroke-linejoin="round" data-gucci-edge />
      <path :d="arm.edge" fill="none" :stroke="arm.planeColor" stroke-width="3.6"
            stroke-linejoin="round" data-gucci-plane />
    </g>
  </svg>
</template>
