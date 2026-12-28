<script setup lang="ts">
import { computed, useId } from 'vue';
import { annularPath } from '../_shared/smartadp';
import { unit } from './reviewed-data';
import type { ReactionData } from './reviewed-data';

const props = defineProps<{ data: ReactionData; overview?: boolean }>();
const gradientId = useId();
// The Figure 4 print profile uses the recorded three visible difficulty
// ranks and a common yield scale measured across separate route branches.
const layout = computed(() => props.overview
  ? { frame: [193, 33], border: undefined,
      barX: 2.8, y: [2.9, 17], width: [160, 159.71], height: [13.1, 14], inset: [2.6, 3],
      lightHeight: [7.9, 9], light: ['#cee3bc', 'url(#' + gradientId + '-light)'],
      dark: ['#8db596', 'url(#' + gradientId + '-dark)'], center: [176.2, 17.1],
      outer: 11.35, inner: 5.1, gap: 3.7 }
  : { frame: [250, 49], border: { x: 1, y: 3, width: 247, height: 43, rx: .3, stroke: '#828282', 'stroke-width': .75 },
      barX: 1.5, y: [3.5, 28.5], width: [196, 196], height: [18, 18], inset: [0, 0], lightHeight: [18, 18],
      light: ['#c2dcb7', '#9cc9e6'], dark: ['#8ab496', '#266fa6'], center: [231, 25],
      outer: 14.2, inner: 8.8, gap: 3 });
const bars = computed(() => [
  { current: props.data.duration, total: props.data.totalDuration },
  { current: props.data.totalYield, total: props.data.yield },
]);
const colors = ['#f1bf5b', '#eca25b', '#e47652'];
const overviewColors = ['#f7cf72', '#f3a261', '#e66f51'];
const paperRails = [
  { name: 'top', x: 2, y: 1, width: 188, height: 3, vertical: true, colors: ['#f1f1f1', '#bababa', '#d0d0d0'] },
  { name: 'bottom', x: 2, y: 30, width: 188, height: 2, vertical: true, colors: ['#c8c8c8', '#bfbfbf'] },
  { name: 'left', x: 1, y: 3, width: 2, height: 28, vertical: false, colors: ['#cdcdcd', '#b0b0b0'] },
  { name: 'right', x: 188, y: 3, width: 3, height: 28, vertical: false, colors: ['#d2d2d2', '#c0c0c0', '#efefef'] },
];
</script>

<template>
  <svg :width="layout.frame[0]" :height="layout.frame[1]" :viewBox="'0 0 ' + layout.frame.join(' ')" role="img" aria-label="SynthLens reaction glyph">
    <defs v-if="overview">
      <linearGradient :id="gradientId + '-dark'" x2="0" y2="1">
        <stop offset=".0357" stop-color="#cfe3f0" />
        <stop offset=".1071" stop-color="#4891c2" />
        <stop offset=".1786" stop-color="#1975b2" />
        <stop offset=".25" stop-color="#1f78b4" />
        <stop offset=".8929" stop-color="#1f78b4" />
        <stop offset=".9643" stop-color="#5d87a4" />
      </linearGradient>
      <linearGradient :id="gradientId + '-light'" x2="0" y2="1">
        <stop offset=".0556" stop-color="#6aa8ce" />
        <stop offset=".1667" stop-color="#a9d0e4" />
        <stop offset=".2778" stop-color="#a6cee3" />
        <stop offset=".8333" stop-color="#a6cee3" />
        <stop offset=".9444" stop-color="#68a7ce" />
      </linearGradient>
      <linearGradient v-for="rail in paperRails" :id="gradientId + '-' + rail.name" :key="rail.name"
        :x2="rail.vertical ? 0 : 1" :y2="rail.vertical ? 1 : 0">
        <stop v-for="(tone, i) in rail.colors" :key="i" :offset="(i + .5) / rail.colors.length" :stop-color="tone" />
      </linearGradient>
    </defs>
    <rect v-if="!overview" v-bind="layout.border" fill="none" />
    <template v-else>
      <rect v-for="rail in paperRails" :key="rail.name" :x="rail.x" :y="rail.y" :width="rail.width"
        :height="rail.height" :fill="'url(#' + gradientId + '-' + rail.name + ')'" :data-frame-rail="rail.name" />
    </template>
    <g v-for="({ total, current }, i) in bars" :key="i">
      <rect :data-channel="i === 0 ? 'total-duration' : 'yield'" :x="layout.barX" :y="layout.y[i]" :width="layout.width[i]! * unit(total)" :height="layout.height[i]" :fill="layout.dark[i]" />
      <rect :data-channel="i === 0 ? 'duration' : 'total-yield'" :x="layout.barX" :y="layout.y[i]! + layout.inset[i]!" :width="layout.width[i]! * unit(current)" :height="layout.lightHeight[i]" :fill="layout.light[i]" />
    </g>
    <path v-for="(color, i) in colors" :key="color" data-channel="difficulty"
      :d="annularPath(layout.center[0]!, layout.center[1]!, layout.outer, layout.inner, -90 + 120 * i + layout.gap, 30 + 120 * i - layout.gap)"
      :fill="overview ? overviewColors[Math.round(2 * unit(data.difficulty[i] ?? 0))] : color"
      :fill-opacity="overview ? 1 : .25 + .75 * unit(data.difficulty[i] ?? 0)" />
  </svg>
</template>
