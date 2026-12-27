<script setup lang="ts">
import { computed } from 'vue'

interface StaircaseEdge {
  x: number
  leafY: number
}

interface Staircase {
  frame: [number, number, number, number]
  headY: number
  columnStep: number
  squareSize: number
  edges: StaircaseEdge[]
}

const props = defineProps<{ data: Staircase }>()
const strokeWidth = computed(() => Math.min(5, props.data.columnStep * .5))

const bands = computed(() => {
  const { edges, headY, squareSize, columnStep } = props.data
  const half = squareSize / 2
  const upper = edges.filter(edge => edge.leafY < headY)
  const lower = edges.filter(edge => edge.leafY > headY)
  const radius = strokeWidth.value
  const tie = upper.length && lower.length ? (columnStep + radius) / 2 : radius / 4

  function arm(part: StaircaseEdge[], sign: 1 | -1) {
    const leaves = part.map(edge => edge.leafY).sort((a, b) => sign * (b - a))
    const columns = part.map(edge => edge.x)
    const left = Math.min(...columns)
    const right = Math.max(...columns)
    const width = right - left + squareSize + tie
    const height = Math.abs(leaves[0] - headY) + squareSize
    const outline = [`M 0 0 h ${sign * width} v ${sign * height}`]
    outline.push(`l ${-sign * (half + radius * .5)} 0`)
    for (let i = 1; i < leaves.length; i++) {
      const advance = columnStep + (i === 1 ? half * .5 : 0)
      outline.push(`l ${-sign * advance} ${leaves[i] - leaves[i - 1]}`)
    }
    outline.push('z')
    const x = sign === 1 ? left - half - tie : right + half + tie
    return { d: outline.join(' '), x, y: headY - sign * half }
  }

  return [...(upper.length ? [arm(upper, -1)] : []), ...(lower.length ? [arm(lower, 1)] : [])]
})
</script>

<template>
  <svg :viewBox="data.frame.join(' ')" role="img" aria-label="BioFabric staircase">
    <path v-for="band in bands" :key="band.y" :d="band.d" :transform="`translate(${band.x}, ${band.y})`"
      fill="#e37940" stroke="#e37940" :stroke-width="strokeWidth" stroke-linecap="round" stroke-linejoin="round" />
    <g v-for="edge in data.edges" :key="edge.x" data-biofabric-edge>
      <line :x1="edge.x" :x2="edge.x" :y1="data.headY" :y2="edge.leafY" stroke="black" />
      <rect v-for="y in [data.headY, edge.leafY]" :key="y"
        :x="edge.x - data.squareSize / 2" :y="y - data.squareSize / 2"
        :width="data.squareSize" :height="data.squareSize" />
    </g>
  </svg>
</template>
