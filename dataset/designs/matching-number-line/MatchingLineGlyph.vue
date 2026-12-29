<script setup lang="ts">
import { computed } from 'vue';
import { matchingLineGeometry, type MatchingLineData } from '../_shared/visMatchmaker';

const props = defineProps<{ data: MatchingLineData; autoExtent?: boolean }>();
const geometry = computed(() => matchingLineGeometry(props.data));
const preferenceColors = { matched: '#f5df4e', unmatched: '#000000', notChosen: '#ffffff' };
const viewport = computed(() => {
  const [width, height] = props.data.frame;
  if (!props.autoExtent) return [0, 0, width, height];

  const [start, end, axisY] = props.data.axis;
  let [left, top, right, bottom] = [0, 0, width, height];
  function include(x1: number, x2: number, y: number, radius: number) {
    left = Math.min(left, x1 - radius);
    top = Math.min(top, y - radius);
    right = Math.max(right, x2 + radius);
    bottom = Math.max(bottom, y + radius);
  }
  for (const marker of geometry.value.markers) include(marker.x, marker.x, marker.y, marker.radius);
  for (const range of props.data.possibleRanges ?? []) include(start, end, axisY, range.halfHeight);
  for (const query of geometry.value.queries) include(query.start, query.end, query.y, props.data.tickRadius * .9);
  return [left, top, right - left, bottom - top];
});
</script>

<template>
  <svg :viewBox="viewport.join(' ')" role="img" aria-label="VisMatchmaker agent matching comparison">
    <rect :x="viewport[0]" :y="viewport[1]" :width="viewport[2]" :height="viewport[3]" fill="white" />
    <polygon v-for="(points, i) in geometry.possibleRanges" :key="`range-${i}`" data-possible-welfare :points="points" fill="#f7f7f7" />
    <line v-for="(tick, i) in geometry.ticks" :key="`segment-${i}`"
          :x1="tick.x - (data.axis[1] - data.axis[0]) / (data.tickCount - 1) / 2"
          :x2="tick.x + (data.axis[1] - data.axis[0]) / (data.tickCount - 1) / 2"
          :y1="data.axis[2]" :y2="data.axis[2]" :stroke="tick.color" :stroke-width="data.tickRadius * .65" />
    <circle v-for="(tick, i) in geometry.ticks" :key="i" :cx="tick.x" :cy="data.axis[2]" :r="data.tickRadius" :fill="tick.color" />
    <rect data-matching-comparison :x="geometry.band.x" :y="data.axis[2] - data.bandHeight / 2"
          :width="geometry.band.width" :height="data.bandHeight" :fill="geometry.band.color" />
    <g v-for="marker in geometry.markers" :key="marker.index">
      <circle v-if="marker.radius > 0" :data-matching-marker="marker.index" :cx="marker.x" :cy="marker.y"
              :r="Math.max(0, marker.radius - marker.borderWidth / 2)" :fill="marker.color"
              :stroke="marker.border" :stroke-width="Math.min(marker.borderWidth, marker.radius * 2)" />
    </g>
    <text v-if="data.label" :x="data.label.position[0]" :y="data.label.position[1]"
          :font-size="data.label.scale * data.label.popularity" :fill="data.label.color"
          font-family="Arial, sans-serif" font-weight="bold" text-anchor="middle" dominant-baseline="middle" data-agent-label>{{ data.label.name }}</text>
    <g v-if="data.preference">
      <rect v-for="(state, i) in data.preference.states" :key="i" :data-preference-cell="i"
            :x="data.preference.start[0] + i * data.preference.pitch" :y="data.preference.start[1]"
            :width="data.preference.width" :height="data.preference.height" :fill="preferenceColors[state]"
            :stroke="data.preference.highlighted === i ? '#ff3a25' : state === 'notChosen' ? '#111111' : 'none'"
            :stroke-width="data.preference.highlighted === i ? 3.5 : 2" />
      <rect v-for="(filled, i) in data.preference.quotas" :key="`quota-${i}`" :data-quota="i"
            :x="data.preference.quotaStart[0]" :y="data.preference.quotaStart[1] + i * data.preference.width * 1.2"
            :width="data.preference.width" :height="data.preference.width" :fill="filled ? '#f5df4e' : '#000000'" />
    </g>
    <g v-for="(query, i) in geometry.queries" :key="`query-${i}`" :opacity="query.opacity">
      <line :x1="query.start" :x2="query.end" :y1="query.y" :y2="query.y" :stroke="query.color" stroke-width="3" />
      <circle :cx="query.start" :cy="query.y" :r="data.tickRadius * .9" :fill="query.color" />
      <circle :cx="query.end" :cy="query.y" :r="data.tickRadius * .9" :fill="query.color" />
    </g>
  </svg>
</template>
