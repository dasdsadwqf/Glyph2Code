<script setup lang="ts">
import { computed, useId } from 'vue';
import { zGlyphGeometry, type TargetVueZData } from '../_shared/targetvue';

const props = defineProps<{ data: TargetVueZData }>();
const geometry = computed(() => zGlyphGeometry(props.data));
const points = computed(() => geometry.value.vertices.map(point => point.join(',')).join(' '));
const diskClip = useId();
const arrows = computed(() => geometry.value.vertices.map((vertex,index) => {
  const angle = index * Math.PI * 2 / geometry.value.vertices.length;
  const [cx,cy] = props.data.center;
  return {
    vertex, base: [cx + props.data.baseRadius * Math.cos(angle),cy + props.data.baseRadius * Math.sin(angle)],
    color: (props.data.radialOffsets[index] ?? 0) < 0 ? '#1e669c' : '#e52c25',
  };
}));
const arrow = useId();
</script>

<template>
  <svg role="img" aria-label="TargetVue feature deviation" :viewBox="`0 0 ${data.frame.join(' ')}`">
    <defs>
      <clipPath :id="diskClip">
        <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.baseRadius" />
      </clipPath>
      <marker :id="arrow" viewBox="0 0 6 6" markerWidth="3" markerHeight="3" refX="6" refY="3"
        orient="auto-start-reverse">
        <path d="M0,0L6,3L0,6Z" fill="context-stroke" />
      </marker>
    </defs>
    <template v-if="data.variant === 'star-demo' || data.variant === 'z-demo'">
      <g v-if="data.variant === 'star-demo'" stroke="#292929" stroke-width="1.25">
        <line v-for="({base},index) in arrows" :key="index" :x1="data.center[0]" :y1="data.center[1]"
          :x2="base[0]" :y2="base[1]" />
      </g>
      <g v-else>
        <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.baseRadius" fill="none"
          stroke="#888" stroke-width="4" />
        <line v-for="({base,vertex,color},index) in arrows" :key="index"
          :x1="base[0]" :y1="base[1]" :x2="vertex[0]" :y2="vertex[1]" :stroke="color" stroke-width="2.15"
          :marker-start="`url(#${arrow})`" :marker-end="`url(#${arrow})`" />
        <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.baseRadius*.6" fill="none"
          stroke="#dadada" stroke-width="2" stroke-dasharray="5 5" />
      </g>
      <circle :cx="data.center[0]" :cy="data.center[1]"
        :r="data.baseRadius*(data.variant === 'z-demo' ? 1.46 : 1)" fill="none"
        stroke="#dadada" stroke-width="2.4" stroke-dasharray="6 6" />
      <polygon :points="points" fill="none" stroke="#141414" stroke-width="4.7" />
    </template>
    <template v-else>
      <polygon :points="points" :fill="data.variant === 'reversed-color' ? '#167BB4' : '#96030C'" />
      <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.baseRadius"
        :fill="data.variant === 'reversed-color' ? '#96030C' : '#167BB4'" />
      <polygon :points="points" fill="white" :clip-path="`url(#${diskClip})`" />
      <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.baseRadius" fill="none"
        stroke="#888" :stroke-width="data.baseRadius * .012" stroke-opacity=".55" />
    </template>
    <circle v-if="data.variant !== 'star-demo'" :cx="data.center[0]" :cy="data.center[1]" :r="geometry.centerRadius"
      :fill="geometry.centerFill" stroke="#111" :stroke-width="data.baseRadius * .038" :stroke-opacity="data.centerOutline" />
  </svg>
</template>
