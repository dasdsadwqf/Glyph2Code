<script setup lang="ts">
type Point = [number, number]
type Score = 0 | 25 | 50 | 100
type ScoreKey = `${Score}`

defineProps<{
  valuePercent: Score
  plate: {
    frame: Point
    panel: [number, number, number, number]
    radius: Point
    centerY: number
    guideY: number
    guideHeight: number
    positions: Record<ScoreKey, number>
    guides: Record<ScoreKey, Point>
  }
}>()
</script>

<template>
  <svg :viewBox="`0 0 ${plate.frame.join(' ')}`" role="img" aria-label="ProvenanceLens horizontal position glyph">
    <rect :width="plate.frame[0]" :height="plate.frame[1]" fill="#f7f7f7" />
    <rect :x="plate.panel[0]" :y="plate.panel[1]" :width="plate.panel[2]" :height="plate.panel[3]" fill="white" />
    <rect :x="plate.guides[valuePercent][0]" :y="plate.guideY - plate.guideHeight / 2"
      :width="plate.guides[valuePercent][1] - plate.guides[valuePercent][0]" :height="plate.guideHeight" fill="#e6e6e6" />
    <ellipse :cx="plate.positions[valuePercent]" :cy="plate.centerY" :rx="plate.radius[0]" :ry="plate.radius[1]" fill="#82a0c2" />
  </svg>
</template>
