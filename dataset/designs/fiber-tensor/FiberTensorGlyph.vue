<script setup lang="ts">
import { computed, useId } from 'vue';
import { fiberOrientation, fiberColor, stressSilhouette, type FiberTensor } from './fiber-tensor';

const props = defineProps<{ data:FiberTensor }>();
const glyph = computed(() => fiberOrientation(props.data));
const cone = computed(() => props.data.kind==='stress' && props.data.stress ? stressSilhouette(props.data.stress) : null);
const id = `fiber-${useId()}`;
</script>

<template>
  <svg :viewBox="`0 0 ${data.frame[0]} ${data.frame[1]}`" role="img" aria-label="Fiber orientation tensor glyph">
    <defs>
      <filter :id="`${id}-smooth`" x="-.15" y="-.18" width="1.30" height="1.36"
        color-interpolation-filters="sRGB">
        <feGaussianBlur :stdDeviation="data.kind==='orientation' ? .38 : .65" />
      </filter>
      <template v-if="cone">
      <linearGradient :id="`${id}-green`">
        <stop offset="0" stop-color="#3e5c38" /><stop offset=".48" stop-color="#a1d192" /><stop offset="1" stop-color="#517a4b" />
      </linearGradient>
      <radialGradient :id="`${id}-rose`" cx=".53" cy=".80" r=".67">
        <stop offset="0" stop-color="#d89e9d" /><stop offset=".64" stop-color="#c89291" /><stop offset="1" stop-color="#5e3f3f" />
      </radialGradient>
      <linearGradient :id="`${id}-front`" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#71504f" /><stop offset=".7" stop-color="#4c3535" /><stop offset="1" stop-color="#684749" />
      </linearGradient>
      </template>
    </defs>
    <g v-if="cone">
      <path :d="cone.skirt" :fill="`url(#${id}-rose)`" />
      <ellipse :cx="cone.top.x" :cy="cone.top.y" :rx="cone.top.rx" :ry="cone.top.ry" :transform="cone.top.transform"
        :fill="`url(#${id}-green)`" data-stress-admissible />
    </g>
    <g :transform="`translate(${data.center.join(' ')})`" :filter="`url(#${id}-smooth)`" data-fiber-orientation>
      <polygon v-for="(face,i) in glyph" :key="i" :points="face.points"
        :fill="fiberColor(data.shade,face.shade)" :stroke="fiberColor(data.shade,face.shade)" stroke-width=".62" />
    </g>
    <path v-if="cone" :d="cone.front" :fill="`url(#${id}-front)`" data-stress-front />
  </svg>
</template>
