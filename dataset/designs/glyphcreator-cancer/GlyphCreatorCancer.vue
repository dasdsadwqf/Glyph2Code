<script setup lang="ts">
import { computed } from 'vue';
import { cancerGlyph, type GlyphCreatorCancerData } from './glyphCreatorCancer';

const props = defineProps<{ data: GlyphCreatorCancerData; autoExtent?: boolean }>();
const geometry = computed(() => cancerGlyph(props.data));
const viewport = computed(() => {
  const [width, height] = props.data.frame;
  if (!props.autoExtent) return [0, 0, width, height];

  const [cx, cy] = props.data.center;
  const { radius, sectors } = geometry.value;
  let [left, top, right, bottom] = [Math.min(0, cx - radius), Math.min(0, cy - radius),
    Math.max(width, cx + radius), Math.max(height, cy + radius)];
  for (const { start, end, outer } of sectors) {
    const angles = [start, end];
    for (let angle = Math.ceil(start / 90) * 90; angle < end; angle += 90) angles.push(angle);
    for (const angle of angles) {
      const radians = angle * Math.PI / 180;
      const x = cx + outer * Math.cos(radians);
      const y = cy + outer * Math.sin(radians);
      left = Math.min(left, x);
      top = Math.min(top, y);
      right = Math.max(right, x);
      bottom = Math.max(bottom, y);
    }
  }
  return [left, top, right - left, bottom - top];
});
</script>

<template>
  <svg :viewBox="viewport.join(' ')" role="img" aria-label="Cancer risk ring glyph">
    <title>{{ data.name }}</title>
    <rect :x="viewport[0]" :y="viewport[1]" :width="viewport[2]" :height="viewport[3]" fill="white" />
    <path v-for="{ index, path } in geometry.sectors" :key="index" :d="path" :fill="data.barColor" :data-case-sector="index" />
    <circle data-risk-circle :cx="data.center[0]" :cy="data.center[1]" :r="geometry.radius" :fill="geometry.color" />
  </svg>
</template>
