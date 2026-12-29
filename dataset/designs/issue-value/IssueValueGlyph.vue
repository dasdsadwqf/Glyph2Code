<script setup lang="ts">
import { computed } from 'vue';
import { issueValueEncoding, type IssueValue } from './issue-value';

const props = defineProps<{ data: IssueValue }>();
const shape = computed(() => issueValueEncoding(props.data));
const viewBox = computed(() => {
  const [w,h] = props.data.frame;
  const t = shape.value.slider;
  const margin = props.data.radius*.42;
  const top = Math.min(0,t ? t.top-margin : 0);
  return `0 ${top} ${Math.max(w,t ? t.x+t.width+margin : 0)} ${Math.max(h,t ? t.top+t.height+margin : 0)-top}`;
});
</script>

<template>
  <svg :viewBox="viewBox" role="img" aria-label="Defect propagation criterion glyph">
    <g data-issue-state :transform="`translate(${data.center[0]} ${data.center[1]})`">
      <circle :r="data.radius*.93" fill="white" stroke="#888" :stroke-width="data.radius*.213" />
      <circle v-if="!shape.symbol" :r="data.radius*.748" :fill="shape.fill" data-issue-fill />
      <text v-else x="0" :y="data.radius*.406" :font-size="data.radius*1.33" text-anchor="middle"
        font-family="Arial, sans-serif" fill="#757575">{{ shape.symbol }}</text>
    </g>
    <g v-if="shape.slider" data-issue-slider :transform="`translate(${shape.slider.x} 0)`">
      <rect :y="shape.slider.top" :width="shape.slider.width" :height="shape.slider.height"
        fill="#fafafa" stroke="#d9d9d9" :stroke-width="data.radius*.09" />
      <rect v-if="shape.slider.length>0" :y="shape.slider.offset" :width="shape.slider.width"
        :height="shape.slider.length" :fill="shape.slider.color" data-issue-weight />
      <line :y1="shape.slider.center" :y2="shape.slider.center" :x2="shape.slider.width"
        stroke="#656565" :stroke-width="data.radius*.10" />
      <g :transform="`translate(0 ${shape.slider.handle})`" data-issue-handle>
        <path d="M0 0 L-3 -1.7 V1.7Z" :transform="`scale(${data.radius*.19*2/3})`" fill="#555" />
        <path d="M0 0 L3 -1.7 V1.7Z" :transform="`translate(${shape.slider.width} 0) scale(${data.radius*.19*2/3})`" fill="#555" />
      </g>
    </g>
  </svg>
</template>
