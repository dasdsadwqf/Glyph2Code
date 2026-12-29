<script setup lang="ts">
import { computed } from 'vue';
import { hoopInsightGeometry, type HoopInsightInput } from './hoopinsight-shot';

const props = defineProps<{data: HoopInsightInput}>();
const g = computed(() => hoopInsightGeometry(props.data));
</script>

<template>
  <svg :viewBox="`0 0 ${g.frame.join(' ')}`" role="img" aria-label="HoopInSight shot comparison glyph"
    overflow="hidden" xmlns="http://www.w3.org/2000/svg" :data-hoopinsight-state="g.status"
    :data-hoopinsight-variant="data.variant" :data-input-kind="data.inputKind"
    :data-hoopinsight-efficiency-known="g.efficiencyKnown">
    <g v-if="g.context" data-hoopinsight-role="source-context" fill="none" stroke="#000">
      <polyline v-for="(line, i) in g.context.guides" :key="i" data-hoopinsight-role="guide"
        :points="line.points.map(p => p.join(',')).join(' ')" :stroke-width="line.width"
        :stroke-linecap="line.round ? 'round' : 'butt'" :stroke-linejoin="line.round ? 'round' : 'miter'" />
    </g>
    <path v-if="g.bodyPath" :d="g.bodyPath" :fill="g.fill" stroke="#000" :stroke-width="g.outlineWidth"
      stroke-linejoin="miter" data-hoopinsight-role="shot" />
    <text v-if="g.status === 'unknown'" :x="g.frame[0]/2" :y="g.frame[1]/2+6" text-anchor="middle"
      font-size="20" fill="#555" data-hoopinsight-role="unknown">?</text>
    <g v-if="g.context" data-hoopinsight-role="labels" font-family="Arial, Helvetica, sans-serif" fill="#000">
      <text v-for="(label, i) in g.context.labels" :key="i" :x="label.baseline[0]" :y="label.baseline[1]"
        :font-size="label.size" :textLength="label.advance" lengthAdjust="spacingAndGlyphs">{{ label.text }}</text>
    </g>
  </svg>
</template>
