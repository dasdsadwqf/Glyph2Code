<script setup lang="ts">
import { computed } from 'vue';
import { perceptualScalabilityStateGeometry, type PerceptualScalabilityStateInput } from './perceptual-scalability-state';

const props = defineProps<{ data: PerceptualScalabilityStateInput }>();
const glyph = computed(() => perceptualScalabilityStateGeometry(props.data));
const transform = computed(() => {
  const [sx, sy, tx, ty] = glyph.value.transform;
  return `matrix(${sx} 0 0 ${sy} ${tx} ${ty})`;
});
</script>

<template>
  <svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Perceptual scalability state glyph"
    :viewBox="`0 0 ${glyph.frame.join(' ')}`" overflow="hidden"
    :data-input-kind="data.inputKind" :data-perceptual-state-mode="data.mode"
    :data-unknown-values="glyph.unknownValues">
    <rect width="100%" height="100%" fill="white" />
    <g :transform="transform">
      <rect v-for="(mark,i) in glyph.background" :key="`b${i}`" v-bind="mark" data-perceptual-state-role="background" />
      <rect v-for="(mark,i) in glyph.tracks" :key="`t${i}`" v-bind="mark" :stroke-width="mark.strokeWidth"
        data-perceptual-state-role="track" />
      <rect v-for="(mark,i) in glyph.fills" :key="`f${i}`" v-bind="mark" data-perceptual-state-role="value-fill" />
      <polyline v-for="(mark,i) in glyph.axes" :key="`a${i}`" :points="mark.points.map(p=>p.join(',')).join(' ')"
        :stroke="mark.color" :stroke-width="mark.width" fill="none" data-perceptual-state-role="axis" />
      <g v-for="(mark,i) in glyph.graphLines" :key="`g${i}`" data-perceptual-state-role="data-line">
        <circle v-if="mark.points.length === 1" :cx="mark.points[0]![0]" :cy="mark.points[0]![1]"
          :r="mark.width / 2" :fill="mark.color" />
        <polyline v-else :points="mark.points.map(p=>p.join(',')).join(' ')" :stroke="mark.color"
          :stroke-width="mark.width" stroke-linecap="round" stroke-linejoin="round" fill="none" />
      </g>
      <polyline v-for="(mark,i) in glyph.legend" :key="`l${i}`" :points="mark.points.map(p=>p.join(',')).join(' ')"
        :stroke="mark.color" :stroke-width="mark.width" fill="none" data-perceptual-state-role="legend" />
      <text v-for="(label,i) in glyph.labels" :key="`x${i}`" :x="label.x" :y="label.y" :font-size="label.size"
        :text-anchor="label.anchor" font-family="Arial,sans-serif" data-perceptual-state-role="label">{{ label.text }}</text>
    </g>
    <rect v-if="glyph.outline" v-bind="glyph.outline" :stroke-width="glyph.outline.strokeWidth"
      data-perceptual-state-role="outline" />
  </svg>
</template>
