<script setup lang="ts">
import { computed, useId } from 'vue';
import { transitionLayout, type PoetryTransition } from './poetry-transition';

const props = defineProps<{ data: PoetryTransition }>();
const layout = computed(() => transitionLayout(props.data));
const id = useId();
const gradient = (i: number) => `${id}-transition-${i}`;
const tint = (rounded: boolean) => {
  const staticView = props.data.mode === 'highlight' || props.data.mode === 'endpoints';
  return rounded !== staticView ? '#f52223' : '#232222';
};
const fade = (time: number, redTrail: boolean) => {
  const distance = layout.value.phase - time;
  return distance >= -.26 ? .28+.69*Math.exp(-Math.abs(distance)*.47) : redTrail ? .36 : .14;
};
const beatOpacity = (index: number, count: number) =>
  Math.min(.78, (.19 + .13 * count) * (.30 + .70 * Math.exp(-1.7 * Math.abs(layout.value.phase-index-.5))));
</script>

<template>
  <svg class="poetry-transition" :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="Vowel transition diagram">
    <rect width="100%" height="100%" fill="white" />
    <defs>
      <linearGradient v-for="edge in layout.edges" :key="edge.index" :id="gradient(edge.index)"
        gradientUnits="userSpaceOnUse" :x1="edge.a.x" :y1="edge.a.y"
        :x2="edge.loop ? edge.a.x+data.step[0]*.35 : edge.b.x" :y2="edge.b.y">
        <stop offset="20%" :stop-color="tint(edge.from.rounded)" />
        <stop offset="78%" :stop-color="tint(edge.to.rounded)" />
      </linearGradient>
    </defs>
    <g class="poetry-transition-paths" fill="none" stroke-linecap="round">
      <template v-for="edge in layout.edges" :key="edge.index">
        <template v-if="data.mode === 'turbulence'">
          <circle v-for="(dot, i) in edge.dots" :key="i" :cx="dot.x" :cy="dot.y" r="1.48"
            :fill="`url(#${gradient(edge.index)})`"
            :opacity="fade(edge.index+dot.t, edge.from.rounded || edge.to.rounded)" />
        </template>
        <template v-else-if="data.mode === 'beat'">
          <path v-if="!edge.loop" :d="edge.path" stroke="#9a9998" stroke-width=".55" opacity=".52" />
          <path v-if="!edge.loop" :d="edge.path" stroke="#eb754d" :stroke-width="Math.min(2.5, .6 + edge.count*.57)"
            :opacity="beatOpacity(edge.index, edge.count)" />
        </template>
        <path v-else :d="edge.path" :stroke="data.mode === 'endpoints' ? '#a0a0a0' : `url(#${gradient(edge.index)})`"
          :stroke-width="data.mode === 'endpoints' ? 1.08 : 1.15" opacity=".8" />
      </template>
    </g>
    <g v-if="data.mode === 'highlight' || data.mode === 'endpoints'" class="poetry-transition-nodes">
      <template v-for="node in layout.nodes" :key="node.key">
        <circle :cx="node.x" :cy="node.y" :r="node.start || node.end ? 3 : 2.65" stroke="#a4a4a4"
          stroke-width=".52" :fill="node.start || node.end ? '#fff' : '#afafaf'" />
        <circle v-if="node.end" :cx="node.x" :cy="node.y" r="1.3" fill="none" stroke="#a4a4a4" stroke-width=".5" />
      </template>
      <template v-if="data.mode === 'endpoints'">
        <template v-for="edge in layout.edges" :key="edge.index">
          <circle v-for="(fraction, i) in [.14,.86]" :key="i" :cx="edge.at(fraction).x" :cy="edge.at(fraction).y" r="1.45"
            :fill="tint(i === 0 ? edge.from.rounded : edge.to.rounded)" />
        </template>
      </template>
    </g>
    <circle v-if="layout.active && (data.mode === 'turbulence' || data.mode === 'highlight')"
      class="poetry-transition-active" :cx="layout.active.x" :cy="layout.active.y"
      :r="data.mode === 'turbulence' ? 7.2 : 1.25" :fill="data.mode === 'highlight' ? '#fff' : 'none'"
      :stroke="tint(layout.activeRounded)" stroke-width=".55" />
  </svg>
</template>
