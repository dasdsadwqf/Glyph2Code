<script setup lang="ts">
import { computed } from 'vue';
import { planetPosition, type QuiltPlanetData } from '../_shared/dataquilt';

const { data, showAxes = true } = defineProps<{ data: QuiltPlanetData; showAxes?: boolean }>();
const mark = computed(() => showAxes ? planetPosition(data) : { x: 0, y: 0 });
const xTicks = [-5,0,5,10,15,20,25,30,35].map(value => ({
  value, ...planetPosition({distanceAu:value,meanTemperatureC:0}),
}));
const yTicks = [-300,-200,-100,0,100,200,300,400,500,600].map(value => ({
  value, ...planetPosition({distanceAu:0,meanTemperatureC:value}),
}));
const spirals = [
  [-3.7,-.5,2.25,1.15,-12,1.12],
  [1.55,-1.15,1.95,1.13,11,1.02],
  [1.20,3.75,2.00,1.05,14,1.1],
  [-.80,-4.65,1.35,1.22,15,1.04],
  [5.15,1.03,1.20,.90,-40,1.02],
  [-3.65,3.91,1.10,1.10,23,1.15],
  [4.72,-4.18,.74,.75,-42,1.12],
];
function spiral(radius: number, turns: number) {
  const points = Array.from({length:48}, (_, index) => {
    const progress = index/47;
    const radians = progress*turns*2*Math.PI;
    const length = radius*(.20+.80*progress);
    return `${(Math.cos(radians)*length).toFixed(3)},${(Math.sin(radians)*length).toFixed(3)}`;
  });
  return points.join(' ');
}
</script>

<template>
  <svg class="dataquilt-planet-glyph" :viewBox="showAxes ? '0 0 181 117' : '-7 -7 14 14'"
    role="img" :aria-label="`${data.planet}, Distance to Sun ${data.distanceAu} AU, Mean temperature ${data.meanTemperatureC} °C`">
    <g v-if="showAxes" data-quilt-planet-axes fill="#273136" font-size="2.5">
      <path d="M3.55 6.4V103H169" fill="none" stroke="#879196" stroke-width=".35" />
      <g v-for="tick in xTicks" :key="tick.value" :transform="`translate(${tick.x} 103)`">
        <path d="M0 0v1.2" stroke="#879196" stroke-width=".35" />
        <text y="4.2" text-anchor="middle">{{ tick.value }}</text>
      </g>
      <g v-for="tick in yTicks" :key="tick.value" :transform="`translate(3.55 ${tick.y})`">
        <path d="M-1.2 0h1.2" stroke="#879196" stroke-width=".35" />
        <text x="3" dy=".8">{{ tick.value }}</text>
      </g>
      <text x="169" y="112" text-anchor="end">Distance from the Sun (AU)</text>
      <text x="13" y="8">Mean temperature (°C)</text>
    </g>
    <g data-quilt-planet-position :transform="`translate(${mark.x} ${mark.y})`">
      <g data-quilt-planet-orb fill="none" stroke="#615f5a" stroke-width=".25" stroke-linecap="round">
        <path d="M-6.42-.35C-6.17-4.88-3.45-6.39.19-6.35C4.23-6.28 6.46-3.62 6.48-.06C6.51 3.91 3.58 6.01.38 6.22C-3.55 6.39-6.57 3.96-6.42-.35Z" stroke-width=".30" />
        <g v-for="([x,y,r,turns,angle,aspect], index) in spirals" :key="index"
          :transform="`translate(${x} ${y}) rotate(${angle}) scale(${aspect} 1)`">
          <ellipse :rx="r" :ry="r*.89" />
          <polyline :points="spiral(r*.92,turns+1)" />
        </g>
      </g>
    </g>
  </svg>
</template>
