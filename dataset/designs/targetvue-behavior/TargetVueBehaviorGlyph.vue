<script setup lang="ts">
import { computed, useId } from 'vue';
import { targetVueAnomalyFill } from '../_shared/targetvue';
import { behaviorArc, behaviorBandPoints, pointOnTimeline, threadSegment, type TargetVueBehavior } from '../_shared/targetvue-behavior';

const props = defineProps<{ data: TargetVueBehavior; autoExtent?: boolean }>();
const normalColors = { neutral: '#e9a124', positive: '#70a558', negative: '#ef652a' };
const diagramColors = { neutral: '#ff9d49', positive: '#a5c36b', negative: '#fa3929' };
const marker = useId();
const geometry = computed(() => props.data.bands.map(band => ({
  color: (props.data.schematic ? diagramColors : normalColors)[band[4]],
  points: behaviorBandPoints(props.data, band),
  ...threadSegment(props.data.center, props.data.radius, band[0], band[2], band[3], props.data.durationScale),
})));
const viewport = computed(() => {
  const data = props.data;
  const [width, height] = data.frame;
  if (!props.autoExtent) return [0, 0, width, height];

  const [cx, cy] = data.center;
  const arcStroke = data.radius * (data.schematic ? .075 : .046);
  const userStroke = Math.max(1, .04 * data.radius);
  const reach = Math.max(data.radius + arcStroke * (data.schematic ? 3 : .5), data.userRadius + userStroke / 2);
  let [left, top, right, bottom] = [Math.min(0, cx - reach), Math.min(0, cy - reach),
    Math.max(width, cx + reach), Math.max(height, cy + reach)];
  function include([x, y]: [number, number], margin: number) {
    left = Math.min(left, x - margin);
    top = Math.min(top, y - margin);
    right = Math.max(right, x + margin);
    bottom = Math.max(bottom, y + margin);
  }
  for (const item of geometry.value) {
    if (data.schematic) {
      include(item.start, 7);
      include(item.end, 15);
    } else {
      for (const point of item.points) include(point, 0);
    }
  }
  return [left, top, right - left, bottom - top];
});
</script>

<template>
  <svg class="targetvue-behavior" :viewBox="viewport.join(' ')" role="img" aria-label="TargetVue activity time arc">
    <rect :x="viewport[0]" :y="viewport[1]" :width="viewport[2]" :height="viewport[3]" fill="white" />
    <defs>
      <marker :id="marker" viewBox="0 0 8 8" markerWidth="3" markerHeight="3" refX="7" refY="4" orient="auto">
        <path d="M0,0 L8,4 L0,8 Z" fill="context-stroke" />
      </marker>
    </defs>
    <circle class="behavior-user" :cx="data.center[0]" :cy="data.center[1]" :r="data.userRadius"
      :fill="targetVueAnomalyFill(data.anomalyTone)" stroke="#191919" :stroke-opacity="data.outline"
      :stroke-width="Math.max(1,.04*data.radius)" />
    <path class="behavior-time-arc" :d="behaviorArc(data)" fill="none" stroke="#909392"
      :stroke-width="data.radius*(data.schematic ? .075 : .046)" stroke-linecap="round"
      :marker-end="data.schematic ? `url(#${marker})` : undefined" />
    <circle v-if="data.schematic && data.bands.length === 0"
      :cx="pointOnTimeline(data.center,data.radius,data.span[0])[0]"
      :cy="pointOnTimeline(data.center,data.radius,data.span[0])[1]" :r="data.radius*.044" fill="#909392" />
    <g class="behavior-activities">
      <template v-for="(mark, index) in geometry" :key="index">
        <template v-if="data.schematic">
          <line :x1="mark.start[0]" :y1="mark.start[1]" :x2="mark.end[0]" :y2="mark.end[1]"
            :stroke="mark.color" stroke-width="5" :marker-end="`url(#${marker})`" />
          <circle :cx="mark.start[0]" :cy="mark.start[1]" r="7" :fill="mark.color" />
        </template>
        <polygon v-else :points="mark.points.map(point => point.join(',')).join(' ')" :fill="mark.color" />
      </template>
    </g>
  </svg>
</template>
