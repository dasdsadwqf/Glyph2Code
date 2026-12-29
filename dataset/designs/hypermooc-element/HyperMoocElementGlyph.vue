<script setup lang="ts">
import { computed } from 'vue'
import { hyperMoocElementGeometry, type HyperMoocElementData } from './hypermooc-element'

defineOptions({ inheritAttrs: false })
const props = defineProps<{data: HyperMoocElementData}>()
const result = computed<{glyph: ReturnType<typeof hyperMoocElementGeometry> | null; error: string}>(previous => {
  try {
    return {glyph: hyperMoocElementGeometry(props.data), error: ''}
  } catch (error) {
    return {glyph: previous?.glyph ?? null, error: error instanceof Error ? error.message : String(error)}
  }
})
</script>

<template>
  <svg
    v-if="result.glyph"
    v-bind="$attrs"
    :viewBox="result.glyph.viewBox"
    overflow="hidden"
    role="img"
    aria-label="HyperMOOC course element glyph"
    :data-hypermooc-element-kind="result.glyph.kind ?? undefined"
    :data-hypermooc-element-state="result.glyph.state"
  >
    <title>{{ result.glyph.label }}</title>
    <rect x="0" y="0" :width="result.glyph.frame[0]" :height="result.glyph.frame[1]" fill="white" />
    <g v-if="result.glyph.kind" :transform="result.glyph.transform">
      <component
        :is="mark.tag"
        v-for="(mark, index) in result.glyph.marks"
        :key="index"
        v-bind="mark.attrs"
        :data-hypermooc-element-layer="mark.role"
      />
    </g>
    <text
      v-else-if="result.glyph.state === 'unknown'"
      :x="result.glyph.frame[0] / 2"
      :y="result.glyph.frame[1] / 2"
      dominant-baseline="central"
      text-anchor="middle"
      :font-size="Math.min(...result.glyph.frame) * .3"
      fill="#555555"
    >?</text>
  </svg>
  <p v-if="result.error" role="status">{{ result.error }}</p>
</template>
