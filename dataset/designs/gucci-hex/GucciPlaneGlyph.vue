<script setup lang="ts">
import { computed, useId } from 'vue';
import encoding from '../_shared/gucci-encoding.json';
import { polar } from '../_shared/smartadp';

const props = defineProps<{ values: readonly number[]; series?: readonly (readonly number[])[] }>();
const id = useId();
const anchors = encoding.palette.map(color => [1,3,5].map(i => parseInt(color.slice(i,i+2),16)));
const fraction = (value: number) => Number.isFinite(value) ? Math.min(1, Math.max(0, value)) : 0;
function purple(value: number) {
  const level = fraction(value)*(anchors.length-1);
  const a = Math.min(Math.floor(level),anchors.length-2);
  const rgb = anchors[a].map((left, i) => Math.round(left+(anchors[a+1][i]-left)*(level-a)));
  return '#' + rgb.map(channel => channel.toString(16).padStart(2,'0')).join('');
}

const triangles = computed(() => encoding.planes.map((plane,i) => {
  const start = polar(0,0,46,-90+60*i);
  const end = polar(0,0,46,-30+60*i);
  return { ...plane, start, end, colorValue: purple(props.values[i] ?? 0) };
}));
const arms = computed(() => encoding.planes.map((plane, i) => {
  const values = props.series?.[i] ?? [];
  const samples = Array.from({length:18},(_, j) => {
    const value = fraction(values[j] ?? 0);
    return { x: 25 + 5*j, h: 4.5+3*value, fill: purple(value) };
  });
  const points = [...samples.map(s => `${s.x},${-s.h}`),
    ...samples.slice().reverse().map(s => `${s.x},${s.h}`)].join(' ');
  return { ...plane, points, samples, angle: -60+60*i, gradient: `${id}-${i}` };
}));
</script>

<template>
  <svg v-if="series" viewBox="-116 -116 232 232" role="img" aria-label="GUCCI six-arm violin glyph">
    <defs>
      <linearGradient v-for="arm in arms" :id="arm.gradient" :key="arm.gradient" gradientUnits="userSpaceOnUse"
        x1="25" x2="110" y1="0" y2="0">
        <stop v-for="(sample,i) in arm.samples" :key="i" :offset="i/17" :stop-color="sample.fill" />
      </linearGradient>
    </defs>
    <g v-for="(arm,i) in arms" :key="arm.name" :transform="`rotate(${arm.angle})`" :data-gucci-arm="i">
      <title>{{ arm.name }}</title>
      <polygon :points="arm.points" :fill="`url(#${arm.gradient})`" stroke="#222" stroke-width="2.5" />
      <polygon :points="arm.points" fill="none" :stroke="arm.color" stroke-width="1.15" />
    </g>
  </svg>
  <svg v-else viewBox="-50 -50 100 100" role="img" aria-label="GUCCI six-plane glyph">
    <g v-for="(triangle,i) in triangles" :key="triangle.name">
      <title>{{ triangle.name }}</title>
      <polygon :points="`0,0 ${triangle.start.x},${triangle.start.y} ${triangle.end.x},${triangle.end.y}`"
        :fill="triangle.colorValue" stroke="#292629" stroke-width="2" :data-gucci-plane="i" />
      <line :x1="triangle.start.x" :y1="triangle.start.y" :x2="triangle.end.x" :y2="triangle.end.y"
        :stroke="triangle.color" stroke-width="2.4" />
    </g>
  </svg>
</template>
