<script setup lang="ts">
import { computed, useId } from 'vue';
import { forceArrowGeometry, forceArrowPaint, forceArrowViewport, type ForceArrow } from '../_shared/force-arrow';

const props = defineProps<{ data: ForceArrow; fitViewport?: boolean }>();
const shape = computed(() => forceArrowGeometry(props.data));
const paint = computed(() => forceArrowPaint(props.data));
const viewBox = computed(() => (
  props.fitViewport ? forceArrowViewport(props.data) : [0,0,...props.data.frame]
).join(' '));
const id = `force-${useId()}`;
</script>

<template>
  <svg :viewBox="viewBox" role="img" aria-label="Local force field arrow in three dimensions">
    <defs>
      <linearGradient :id="`${id}-shaft`" x1="0" x2="0" y1="0" y2="1">
        <stop v-for="(offset,i) in [0,.26,.56,1]" :key="i" :offset="offset" :stop-color="paint.shaft[i]" />
      </linearGradient>
      <linearGradient :id="`${id}-head`" x1=".17" x2=".74" y1="0" y2="1">
        <stop v-for="(offset,i) in [0,.30,.53,1]" :key="i" :offset="offset" :stop-color="paint.head[i]" />
      </linearGradient>
      <radialGradient :id="`${id}-tip`" cx=".91" cy=".41" r=".56">
        <stop offset="0" :stop-color="paint.tip" stop-opacity=".7" />
        <stop offset="1" :stop-color="paint.tip" stop-opacity="0" />
      </radialGradient>
    </defs>
    <g :transform="`translate(${data.tail[0]} ${data.tail[1]}) rotate(${data.bearing})`" data-force-pose>
      <path :d="shape.shaft" :fill="`url(#${id}-shaft)`" data-force-shaft />
      <g :transform="`translate(${Math.max(0,data.shaftLength)} 0)`">
        <path :d="shape.head" :fill="`url(#${id}-head)`" data-force-head />
        <path :d="shape.head" :fill="`url(#${id}-tip)`" />
      </g>
    </g>
  </svg>
</template>
