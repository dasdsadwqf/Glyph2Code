<script setup lang="ts">
import { ref, watchEffect } from 'vue'

type Kind = 'invite' | 'ack' | 'ring' | 'bye' | 'cancel' | 'issue' | 'two-issues' | 'gray'
type RGB = [number, number, number]
type FontStrip = {
  origin: [number, number]
  width: number
  coverage: string
}
type TileAppearance = { fill: RGB; label: string; ink: 0 | 255; strips: FontStrip[]; marks: 0 | 1 | 2 }

const props = defineProps<{
  data: { kind: Kind }
  printStyle: { gamma: number; tileSize: 36; types: Record<Kind, TileAppearance> }
}>()

const canvas = ref<HTMLCanvasElement>()

function punctuation(x: number, y: number, count: number): number {
  for (let index = 0; index < count; index++) {
    const left = 17 - 4 * (count - 1) + index * 8
    if (x < left || x >= left + 2) continue
    if (y === 15 && x === left) return .588
    if ((y >= 9 && y < 16) || (y >= 25 && y < 28)) return 1
    if (y >= 16 && y < 23) return .45
  }
  return 0
}

function labelCoverage(x: number, y: number, { strips, marks }: TileAppearance): number {
  if (marks) return punctuation(x, y, marks)
  for (const strip of strips) {
    const column = x - strip.origin[0]
    const row = y - strip.origin[1]
    if (column < 0 || column >= strip.width || row < 0) continue
    const sample = strip.coverage[row * strip.width + column]
    if (sample !== undefined) return Number.parseInt(sample, 17) / 16
  }
  return 0
}

watchEffect(() => {
  if (!canvas.value) return
  const { tileSize: size, gamma, types } = props.printStyle
  const appearance = Object.hasOwn(types, props.data.kind) ? types[props.data.kind] : undefined
  if (!appearance) throw new Error('Unknown sequence tile kind')
  const context = canvas.value.getContext('2d')
  if (!context) throw new Error('Canvas 2D is unavailable')
  const raster = context.createImageData(size, size)
  const exponent = appearance.marks ? 1 : gamma
  const mark = appearance.ink ** exponent
  const backing = appearance.fill.map(value => value ** exponent)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const coverage = labelCoverage(x, y, appearance)
      const index = (y * size + x) * 4
      for (let channel = 0; channel < 3; channel++) {
        raster.data[index + channel] = Math.round(
          ((1 - coverage) * backing[channel] + coverage * mark) ** (1 / exponent),
        )
      }
      raster.data[index + 3] = 255
    }
  }
  context.putImageData(raster, 0, 0)
})
</script>

<template>
  <canvas ref="canvas" :width="printStyle.tileSize" :height="printStyle.tileSize"
    role="img" :aria-label="printStyle.types[data.kind].label || 'Unmarked sequence event'" />
</template>
