<script setup lang="ts">
import { computed, useId } from 'vue';
import { signBoundary, signColor, starVertex, triangleVertices, type OnTubeData, type Point } from './onTube';

const props = defineProps<{ data: OnTubeData }>();
const id = useId();
const viewport = computed(() => '0 0 ' + props.data.reference.slice(2).join(' '));
const transform = computed(() => `translate(${props.data.anchor.join(' ')}) scale(${props.data.scale})`);
const vertices = computed(() => {
  const data = props.data;
  if (data.mode === 'triangle') return triangleVertices(data.width, data.height);
  if (data.mode === 'star') return data.axes.map(starVertex);
  return signBoundary(data.value).map(([x,y]): Point => [x * data.shapeScale[0], y * data.shapeScale[1]]);
});
const colors = ['#fb302d', '#184cfc', '#00a507', '#ae9300', '#a334ed'];
const toPoints = (points: Point[]) => points.map(p => p.join(',')).join(' ');
const wedges = computed(() => vertices.value.map((start, i, list) => {
  const j = (i+1) % list.length;
  const end = list[j];
  const middle: Point = [(start[0]+end[0])/2,(start[1]+end[1])/2];
  return { start, end, middle, from: colors[i], to: colors[j] };
}));
</script>

<template>
  <svg :viewBox="viewport" role="img" aria-label="On-Tube glyph">
    <g :transform="transform">
      <polygon v-if="data.mode === 'triangle'" data-on-tube-triangle="" :points="toPoints(vertices)"
        :fill="data.color" stroke="black" stroke-linejoin="round" :stroke-width="data.outline" />
      <template v-else-if="data.mode === 'star'">
        <defs v-if="data.style === 'blend'">
          <linearGradient v-for="(wedge,i) in wedges" :id="`${id}-${i}`" :key="i"
            gradientUnits="userSpaceOnUse" :x1="wedge.start[0]" :x2="wedge.end[0]"
            :y1="wedge.start[1]" :y2="wedge.end[1]">
            <stop :stop-color="wedge.from" />
            <stop offset="1" :stop-color="wedge.to" />
          </linearGradient>
        </defs>
        <polygon data-on-tube-star="" :points="toPoints(vertices)" :fill-opacity="data.fillOpacity"
          :fill="data.style==='example' ? '#c0cef2' : data.style==='dark' ? '#292929' : 'none'"
          :stroke="data.style==='example' ? '#0149ff' : ['wire','colored-axes'].includes(data.style) ? '#333' : 'none'"
          :stroke-width="data.outline" stroke-linejoin="round" />
        <g v-if="data.style==='split'" opacity=".75">
          <g v-for="(wedge,i) in wedges" :key="i">
            <polygon :points="toPoints([[0,0],wedge.start,wedge.middle])" :fill="wedge.from" />
            <polygon :points="toPoints([[0,0],wedge.middle,wedge.end])" :fill="wedge.to" />
            <polyline :points="toPoints([wedge.start,wedge.middle])" fill="none"
              :stroke="wedge.from" :stroke-width="data.outline" />
            <polyline :points="toPoints([wedge.middle,wedge.end])" fill="none"
              :stroke="wedge.to" :stroke-width="data.outline" />
          </g>
        </g>
        <g v-if="data.style==='blend'">
          <polygon v-for="(wedge,i) in wedges" :key="i"
            :points="toPoints([[0,0],wedge.start,wedge.end])" :fill="`url(#${id}-${i})`" />
        </g>
        <line v-for="(axis,i) in data.axes" :key="i" :x2="data.style==='example' ? axis.direction[0] : vertices[i][0]"
          :y2="data.style==='example' ? axis.direction[1] : vertices[i][1]" stroke-linecap="round"
          :stroke="['colored-axes','dark'].includes(data.style) ? colors[i] : '#222'"
          :stroke-width="data.guideWidth" />
      </template>
      <polygon v-else data-on-tube-sign="" :points="toPoints(vertices)" :fill="signColor(data.value,data.palette)" />
    </g>
  </svg>
</template>
