<script setup lang="ts">
import { computed } from 'vue';
import { keywordBarWidth, keywordSeriesPoints, type KeywordTrendData } from './keyword-trends';

const props = defineProps<{ data: KeywordTrendData }>();
const points = computed(() => {
  const { data } = props;
  return data.kind === 'series'
    ? keywordSeriesPoints(data.values, data.xStart, data.xStep, data.zeroY, data.countScale)
    : [];
});
const barWidth = computed(() => props.data.kind === 'count' ? keywordBarWidth(props.data.count) : 0);
const viewBox = computed(() => {
  const { data } = props;
  const [width, height] = data.frame;
  if (data.kind === 'count') return `0 0 ${Math.max(width, data.xStart + barWidth.value)} ${height}`;
  const y = points.value.map(([, y]) => y);
  const top = Math.min(0, Math.min(...y) - data.strokeWidth / 2);
  const bottom = Math.max(height, Math.max(...y) + data.strokeWidth / 2);
  return `0 ${top} ${width} ${bottom - top}`;
});
</script>

<template>
  <svg :viewBox="viewBox" role="img" :aria-label="data.kind === 'series' ? 'Annual keyword trend' : 'Total keyword count'">
    <polyline v-if="data.kind === 'series'" :points="points.map(point => point.join(',')).join(' ')"
      stroke="#207cb6" :stroke-width="data.strokeWidth" fill="none" />
    <template v-else>
      <rect :x="data.xStart" :y="data.barY" :width="barWidth" :height="data.barHeight" fill="#b3d9d9" />
      <text :x="data.textX" :y="data.textY" font-family="Times New Roman, serif" font-size="7"
        text-anchor="end">{{ Math.max(0, Number(data.count) || 0) }}</text>
    </template>
  </svg>
</template>
