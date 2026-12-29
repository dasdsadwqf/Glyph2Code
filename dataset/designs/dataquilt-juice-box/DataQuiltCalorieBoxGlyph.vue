<script setup lang="ts">
import { computed } from 'vue'

interface QuiltCalorieRecord {
  normalizedCalories: number
  juiceId: number
}

const { record } = defineProps<{ record: QuiltCalorieRecord }>()
const bottom = 40.6
const width = 6.2
const scale = width / 100
const seam = width * 0.31
const capDepth = width * 0.32
const height = computed(() => 12.1 + 25.7 * record.normalizedCalories)
const top = computed(() => bottom - height.value)
</script>

<template>
  <svg class="dataquilt-juice-box-glyph" viewBox="0 0 9.2 41.6" role="img"
    :data-box-top="top" :data-box-bottom="bottom" :data-box-width="width"
    :aria-label="`Juice ${record.juiceId}, Normalized calorie display value ${record.normalizedCalories}`">
    <g transform="translate(0.8 0)" stroke="#2f2809" :stroke-width="scale * 3"
      stroke-linejoin="round" stroke-linecap="round">
      <path data-quilt-box-side :d="`M0 ${top + capDepth * .76}
        L${seam} ${top + capDepth * 1.38} V${bottom}
        Q${seam * .65} ${bottom - capDepth * .1} 0 ${bottom - capDepth * .68}Z`" fill="#f0b904" />
      <path data-quilt-box-front :d="`M${seam} ${top + capDepth * 1.38}
        L${width} ${top + capDepth * .45} V${bottom - capDepth * .76}
        Q${width * .58} ${bottom - capDepth * .14} ${seam} ${bottom}Z`" fill="#f3c200" />
      <g data-quilt-box-cap :transform="`translate(0 ${top}) scale(${scale})`" stroke-width="3">
        <path d="M0 24L66 0L100 14L31 44Z" fill="#ffd518" />
        <path d="M0 24L31 44L13 58Z" fill="#f6c410" />
        <path d="M13 58L18 35L31 44M18 35L27 30" fill="none" />
        <path d="M68 11L82-26Q83-29 86-28L117-16" fill="none" stroke="#666660" stroke-width="7" />
        <path d="M68 11L82-26Q83-29 86-28L117-16" fill="none" stroke="#c4c6bf" stroke-width="4" />
      </g>
    </g>
  </svg>
</template>
