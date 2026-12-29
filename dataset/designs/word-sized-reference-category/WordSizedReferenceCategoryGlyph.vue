<script setup lang="ts">
import { computed, useId } from 'vue'
import { wordSizedReferenceCategoryGeometry, type WordSizedReferenceCategoryData } from './word-sized-reference-category'

const props = defineProps<{ data: WordSizedReferenceCategoryData }>()
const geometry = computed(() => wordSizedReferenceCategoryGeometry(props.data))
const edge = useId()
</script>

<template>
  <svg xmlns="http://www.w3.org/2000/svg" :viewBox="`0 0 ${geometry.frame.join(' ')}`" overflow="hidden"
    role="img" aria-label="Publication group structure symbol" :data-input-kind="data.inputKind"
    :data-category-axis="data.record.axis" :data-reference-category="data.record.category ?? undefined">
    <rect width="100%" height="100%" fill="white" />
    <rect v-if="geometry.rule" x="0" width="100%" :y="geometry.rule.top" :height="geometry.rule.height"
      fill="black" data-reference-category-role="publication-rule" />
    <defs v-if="geometry.edgeSoftness">
      <filter :id="edge" color-interpolation-filters="sRGB">
        <feGaussianBlur :stdDeviation="geometry.edgeSoftness" />
      </filter>
    </defs>
    <g v-if="geometry.publicationStrips.length" data-reference-category-role="publication-sampled-groups">
      <rect v-for="(strip, index) in geometry.publicationStrips" :key="index"
        :x="strip.x" :y="strip.y" :width="strip.width" height="1" :fill="strip.color" />
    </g>
    <g v-else :filter="geometry.edgeSoftness ? `url(#${edge})` : undefined">
      <g :transform="geometry.transform" fill="#c00000">
        <circle v-for="ring in geometry.rings" :key="ring.centerX" :cx="ring.centerX" :cy="ring.centerY"
          :r="ring.radius" :stroke-width="ring.width" stroke="#c00000" fill="none" data-reference-category-role="group" />
        <rect v-for="(bar, index) in geometry.bars" :key="index" :x="bar.x" :y="bar.y" :width="bar.width"
          :height="bar.height" :data-reference-category-role="bar.role" />
      </g>
    </g>
  </svg>
</template>
