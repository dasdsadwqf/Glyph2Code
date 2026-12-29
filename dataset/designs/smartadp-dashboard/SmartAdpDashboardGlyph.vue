<script setup lang="ts">
import { computed } from 'vue';
import { annularPath, polar } from '../_shared/smartadp';
import { coverageAngles, gaugeAngle, radialSize, type SmartAdpDashboard } from '../_shared/smartadp-dashboard';

const { data } = defineProps<{ data: SmartAdpDashboard }>();
const point = (radius: number, angle: number) => polar(...data.center,radius,angle);
const band = ([inner,outer]: [number,number], [start,end]: [number,number]) =>
  annularPath(...data.center,outer,inner,start,end);
const reach = computed(() => coverageAngles(data.reach.domain,data.divider,data.weekdayReach,data.weekendReach));
const angle = computed(() => gaugeAngle(data.speed,data.speedBand.domain));
const pointer = computed(() => [point(data.needle.length,angle.value),
  point(data.needle.halfWidth,angle.value+90), point(data.needle.halfWidth,angle.value-90)]
  .map(p => `${p.x},${p.y}`).join(' '));
const speedBands = computed(() => {
  const { domain: [start,end], radii, palette, gap } = data.speedBand;
  const width = (end-start+gap)/palette.length;
  return palette.map((color,index) => ({
    color, path: band(radii,[start+width*index,start+width*(index+1)-gap]),
  }));
});
const pointMarkers = computed(() => data.pointsOfInterest.map(item =>
  ({ ...point(item.distance,item.angle), radius: radialSize(data.pointScale,item.value) })));
const marks = computed(() => data.ticks.map(tick => ({
  start: point(tick.start,tick.angle), end: point(tick.end,tick.angle), color: tick.color,
})));
const dividerLine = computed(() => ({
  inner: point(data.reach.radii[0],data.divider),
  outer: point(data.reach.radii[1]+data.lineWidth*2,data.divider),
}));
const rangePaths = computed(() => {
  if (!data.speedRange) return [];
  const { range, quartiles, rangeRadii, quartileRadii, quartileColor } = data.speedRange;
  const rad = ([a,b]: [number,number]): [number,number] =>
    [gaugeAngle(a,data.speedBand.domain),gaugeAngle(b,data.speedBand.domain)];
  return [
    { path: band(rangeRadii,rad(range)), color: '#222' },
    { path: band(quartileRadii,rad(quartiles)), color: quartileColor },
  ];
});
</script>

<template>
  <svg class="smartadp-dashboard-glyph" :viewBox="`0 0 ${data.frameSize.join(' ')}`"
    role="img" aria-label="SmartAdP billboard plan cost, traffic speed, reach and points of interest">
    <path :d="band(data.reach.radii,data.reach.domain)" :fill="data.reach.color" stroke="#c3c4c6"
      :stroke-width="data.lineWidth/2" />
    <path data-adp-reach :d="band(data.reach.radii,reach)" :fill="data.reachColor" />
    <line v-for="(tick,i) in marks" :key="i" :x1="tick.start.x" :y1="tick.start.y"
      :x2="tick.end.x" :y2="tick.end.y" :stroke="tick.color" :stroke-width="data.lineWidth*.55" />
    <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.rim" fill="white"
      :stroke="data.circleColor" :stroke-width="data.lineWidth" />
    <path v-for="(item,i) in speedBands" :key="i" :d="item.path" :fill="item.color" />
    <path v-for="(item,i) in rangePaths" :key="i" :d="item.path" :fill="item.color" :data-adp-speed-range="i" />
    <polygon data-adp-needle :points="pointer" :fill="data.circleColor" />
    <circle data-adp-cost :cx="data.center[0]" :cy="data.center[1]"
      :r="radialSize(data.costScale,data.relativeCost)" :fill="data.circleColor" />
    <circle v-for="(mark,i) in pointMarkers" :key="i" data-adp-point :cx="mark.x" :cy="mark.y"
      :r="mark.radius" :fill="data.circleColor" />
    <line :x1="dividerLine.inner.x" :y1="dividerLine.inner.y" :x2="dividerLine.outer.x" :y2="dividerLine.outer.y"
      stroke="#333" :stroke-width="data.lineWidth" :stroke-dasharray="`${data.lineWidth*2.8} ${data.lineWidth*1.8}`" />
  </svg>
</template>
