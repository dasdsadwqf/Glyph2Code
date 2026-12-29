<script setup lang="ts">
import { computed } from 'vue';
import { surveyEncoding, type SurveyGlyph } from './survey-glyph';

const props = defineProps<{ data: SurveyGlyph; autoExtent?: boolean }>();
const lines = computed(() => surveyEncoding(props.data));
const viewBox = computed(() => {
  const [width, height] = props.data.frame;
  if (!props.autoExtent) return `0 0 ${width} ${height}`;

  let [left, top, right, bottom] = [0, 0, width, height];
  for (const line of lines.value) {
    const padding = line.width / 2;
    for (const [x, y] of line.points) {
      left = Math.min(left, x - padding);
      top = Math.min(top, y - padding);
      right = Math.max(right, x + padding);
      bottom = Math.max(bottom, y + padding);
    }
  }
  return [left, top, right - left, bottom - top].join(' ');
});
</script>

<template>
  <svg :viewBox="viewBox" role="img" aria-label="Survey responses and time spent"
    class="survey-glyph">
    <rect width="100%" height="100%" fill="white" />
    <rect v-if="data.shade" v-bind="data.shade" />
    <line v-if="data.baseline !== undefined" :x1="data.origin[0]" :x2="data.origin[0] + (data.columns - 1) * data.step[0]"
      :y1="data.baseline" :y2="data.baseline" stroke="#b6cdf1" :stroke-width="data.strokeWidth / 7" />
    <polyline v-for="(line, i) in lines" :key="i"
      :points="line.points.map(point => point.join(',')).join(' ')" :opacity="line.opacity"
      :stroke-width="line.width" fill="none" stroke="#000" stroke-linejoin="round" stroke-linecap="round" />
    <text v-for="(label, i) in data.labels" :key="i" :x="label.at[0]" :y="label.at[1]" fill="#aaa"
      text-anchor="middle" font-family="Arial, sans-serif" font-size="14">{{ label.text }}</text>
  </svg>
</template>

<style scoped>
.survey-glyph { display: block; width: 100%; max-height: 100%; }
</style>
