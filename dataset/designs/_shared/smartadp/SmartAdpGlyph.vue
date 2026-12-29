<script setup lang="ts">
import { computed } from 'vue';
import { annularPath, frames, polar, projectGlyph } from '../smartadp';
import type { SmartAdpData, SmartAdpDesign } from '../smartadp';

const props = defineProps<{ design: SmartAdpDesign; data: Readonly<SmartAdpData> }>();
const frame = computed(() => frames[props.design]);
const glyph = computed(() => projectGlyph(props.design, props.data));
const palette = ['#d4d4d5', '#ccc5c7', '#c7b4b8', '#c4a4a7', '#c19296', '#c18185',
  '#c37074', '#c55c61', '#ca464a', '#d03233', '#c72b2c', '#be272e'];

function band(outer: number, inner: number, start: number, end: number) {
  return annularPath(frame.value.cx, frame.value.cy, outer, inner, start, end);
}

function radialTick(angle: number, radius: number, length: number) {
  const { cx, cy } = frame.value;
  return [polar(cx, cy, radius, angle), polar(cx, cy, radius - length, angle)] as const;
}

const reachTicks = computed(() => Array.from({ length: 11 }, (_, i) => {
  const angle = -210 + i * 15;
  return radialTick(angle, frame.value.reachOuter, angle === -90 || angle === -165 ? frame.value.band || 15.6 : 9.2);
}));
const rulerTicks = Array.from({ length: 11 }, (_, i) => 23.074 + 15.6166 * i);
const speedTicks = computed(() => Array.from({ length: 13 }, (_, i) =>
  radialTick(-210 + 20 * i, frame.value.rim, i % 4 === 1 ? 15.6 : 9.4)));
const speedSegments = computed(() => palette.slice(0, Math.ceil(glyph.value.speedBlocks)).map((color, i) => {
  const { rim, band: thickness } = frame.value;
  const start = -210 + 20 * i + 1;
  const width = 18 * Math.min(1, glyph.value.speedBlocks - i);
  return { color, path: band(rim - 6.25, rim - 6.25 - thickness, start, start + width) };
}));
const pointer = computed(() => {
  const angle = glyph.value.pointerAngle;
  if (angle === null) return '';
  const { cx, cy, rim } = frame.value;
  const tip = polar(cx, cy, rim * (props.design === 'C' ? 0.74 : 0.865), angle);
  const halfWidth = frame.value.cost * 0.32;
  const base = [polar(cx, cy, halfWidth, angle - 90), polar(cx, cy, halfWidth, angle + 90)];
  return [tip, ...base].map(({ x, y }) => `${x},${y}`).join(' ');
});
</script>

<template>
  <svg :width="frame.width" :height="frame.height" :viewBox="`0 0 ${frame.width} ${frame.height}`"
    role="img" :aria-label="`SmartAdP Plan ${design}, Coverage, speed and cost`">
    <template v-if="design === 'C'">
      <rect x="7.46" y="42.2" width="187.4" height="31.23" fill="#e8e7e6" stroke="#c3c4c6" stroke-width="1.36" />
      <rect data-channel="reach" :x="glyph.reachStart" y="42.2" :width="glyph.reachEnd - glyph.reachStart" height="31.23" fill="#5aa9d9" />
      <g stroke="#77797c" stroke-width="1.36">
        <line v-for="(x, i) in rulerTicks" :key="x" :x1="x" :x2="x" y1="42.2" :y2="i === 2 || i === 7 ? 57.8 : 51.6" />
      </g>
      <g fill="#010202" font-family="Arial, sans-serif" font-size="16">
        <text x="21" y="17" textLength="108" lengthAdjust="spacingAndGlyphs">Weekday Reach</text>
        <text x="140" y="17" textLength="110" lengthAdjust="spacingAndGlyphs">Weekend Reach</text>
      </g>
      <g fill="none" stroke="#6d6e71" stroke-width="3.4">
        <path :d="`M ${frame.cx} 20.4 V 41.8`" />
        <template v-for="(end, i) in [glyph.reachStart, glyph.reachEnd]" :key="i">
          <path v-if="Math.abs(end-frame.cx)>10" :d="`M ${end} 20.4 V 41.8 M ${end + (i ? -3 : 3)} 30.5 H ${frame.cx + (i ? 4 : -4)} M ${end + (i ? -8 : 8)} 25 l ${i ? 5 : -5} 5.5 l ${i ? -5 : 5} 5.5 M ${frame.cx + (i ? 9 : -9)} 25 l ${i ? -5 : 5} 5.5 l ${i ? 5 : -5} 5.5`" />
        </template>
      </g>
    </template>
    <template v-else>
      <path :d="band(frame.reachOuter, frame.rim, -225, -45)" fill="#e8e7e6" stroke="#c3c4c6" stroke-width="1.36" />
      <path data-channel="reach" :d="band(frame.reachOuter, frame.rim, glyph.reachStart, glyph.reachEnd)" fill="#5aa9d9" />
      <g stroke="#77797c" stroke-width="1.36">
        <line v-for="([a, b], i) in reachTicks" :key="i" :x1="a.x" :y1="a.y" :x2="b.x" :y2="b.y" />
      </g>
    </template>
    <circle :cx="frame.cx" :cy="frame.cy" :r="frame.rim" fill="white" :stroke="data.circleColor" stroke-width="1.36" />
    <g v-if="design === 'D'" stroke="#77797c" stroke-width="1.36">
      <line v-for="([a, b], i) in speedTicks" :key="i" :x1="a.x" :y1="a.y" :x2="b.x" :y2="b.y" />
    </g>
    <path v-for="segment in speedSegments" :key="segment.color" data-channel="speed-block" :d="segment.path" :fill="segment.color" />
    <polygon v-if="pointer" data-channel="speed-pointer" :points="pointer" :fill="data.circleColor" />
    <circle data-channel="cost" :cx="frame.cx" :cy="frame.cy" :r="glyph.costRadius" :fill="data.circleColor" />
    <line :x1="frame.cx" :x2="frame.cx" :y1="design === 'C' ? 32.8 : frame.cy-frame.reachOuter-8.8"
      :y2="frame.cy-frame.rim" stroke="#010202" stroke-width="3.02" stroke-dasharray="9.2 6.1" />
  </svg>
</template>
