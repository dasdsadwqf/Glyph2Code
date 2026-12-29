<script setup lang="ts">
import { computed } from 'vue';
import { agendaBars, type DiscussionFlowsData } from './discussionFlows';

const props=defineProps<{ data:DiscussionFlowsData; autoExtent?:boolean }>();
const bars=computed(()=>agendaBars(props.data.topics,props.data.durationUnit,props.data.pitch));
const viewport = computed(() => {
  const [, , width, height] = props.data.reference;
  if (!props.autoExtent) return [0, 0, width, height];

  const [cx, cy] = props.data.anchor;
  const half = props.data.barWidth / 2;
  let [left, top, right, bottom] = [0, 0, width, height];
  for (const bar of bars.value) {
    for (const segment of bar.segments) {
      if (segment.height <= 0) continue;
      left = Math.min(left, cx + bar.x - half);
      right = Math.max(right, cx + bar.x + half);
      top = Math.min(top, cy + segment.y);
      bottom = Math.max(bottom, cy + segment.y + segment.height);
    }
  }
  return [left, top, right - left, bottom - top];
});
</script>

<template>
  <svg :viewBox="viewport.join(' ')" role="img" aria-label="Meeting agenda glyph">
    <rect :x="viewport[0]" :y="viewport[1]" :width="viewport[2]" :height="viewport[3]" :fill="data.background" />
    <g :transform="`translate(${data.anchor.join(' ')})`">
      <g v-for="(bar,i) in bars" :key="i" :transform="`translate(${bar.x} 0)`" data-agenda-topic="">
        <rect v-for="(segment,j) in bar.segments" :key="j" data-agenda-segment=""
          :x="-data.barWidth/2" :y="segment.y" :width="data.barWidth" :height="segment.height" :fill="segment.color" />
      </g>
    </g>
  </svg>
</template>
