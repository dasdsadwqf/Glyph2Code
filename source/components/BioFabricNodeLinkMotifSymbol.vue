<script setup lang="ts">
import { computed } from 'vue'

type Motif = 'semi-clique' | 'connector' | 'fan'
type Point = [number, number]

const props = defineProps<{ data: { kind: Motif } }>()
const fills = { 'semi-clique': '#f9c351', connector: '#f04a4b', fan: '#f47531' }

function rotatePoint([x, y]: Point, angle: number): Point {
  const sine = Math.sin(angle)
  const cosine = Math.cos(angle)
  return [x * cosine - y * sine, x * sine + y * cosine]
}

function fourfold(commands: [string, Point[]][], start: Point, angle = 0) {
  const position = (point: Point, turn: number) =>
    rotatePoint(point, angle + turn * Math.PI / 2).map(value => 18 + value).join(' ')
  const parts = ['M', position(start, 0)]
  for (let turn = 0; turn < 4; turn++) {
    for (const [command, points] of commands) {
      parts.push(command, ...points.map(point => position(point, turn)))
    }
  }
  return [...parts, 'Z'].join(' ')
}

const semiClique = fourfold([
  ['L', [[.65, -9.59]]],
  ['C', [[6.12, -13.58], [11.15, -15.15], [13.16, -13.17]]],
  ['C', [[15.17, -11.16], [13.61, -6.14], [9.64, -.65]]],
  ['L', [[9.08, 0]]],
], [0, -9.08], .006)

const connector = fourfold([
  ['L', [[.352, -7.074]]],
  ['C', [[1.99, -4.38], [4.38, -1.99], [7.074, -.352]]],
  ['L', [[7.685, 0]]],
], [0, -7.685])

function fanSector() {
  const center: Point = [6.66, 6.668]
  const radius = 22.845
  const endpoint = (angle: number) => [
    center[0] + radius * Math.cos(angle),
    center[1] + radius * Math.sin(angle),
  ].join(' ')
  return `M ${center.join(' ')} L ${endpoint(.11845)} A ${radius} ${radius} 0 0 1 ${endpoint(1.44515)} Z`
}

const outlines = { 'semi-clique': semiClique, connector, fan: fanSector() }
const kind = computed(() => props.data.kind)
</script>

<template>
  <svg viewBox="0 0 36 36" role="img" aria-label="Node-link motif category">
    <path :d="outlines[kind]" :fill="fills[kind]" stroke="#767171" stroke-width=".2687"
      stroke-linejoin="miter" data-motif-symbol />
  </svg>
</template>
