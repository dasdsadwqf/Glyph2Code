<script setup lang="ts">
import { computed } from 'vue';
import { annularPath, polar } from '../smartadp';
import { radarStatistics, signedProfile, type ClusterScatterData } from './cluster-scatter';

const props = defineProps<{ values: ClusterScatterData }>();
const radius = 49;
const mode = computed(() => props.values.mode);
const departures = computed(() => 'departures' in props.values ? props.values.departures : []);
const axisCount = computed(() => 'means' in props.values ? props.values.means.length : departures.value.length);
const axes = computed(() => Array.from({ length: axisCount.value }, (_, i) => polar(0, 0, radius, 360*i/axisCount.value)));
const radar = computed(() => 'means' in props.values ? radarStatistics(props.values.means, props.values.deviations) : undefined);
const relativeBaseline = computed(() => 'departures' in props.values ? props.values.baselineRatio ?? .5 : .5);
const rim = computed(() => 'departures' in props.values ? props.values.rim : undefined);
const base = computed(() => relativeBaseline.value*radius);
const z = computed(() => mode.value === 'z' ? signedProfile(departures.value) : []);
const wave = computed(() => mode.value === 'wave' ? signedProfile(departures.value, 10, false) : []);
const baseline = computed(() => `M ${base.value} 0 a ${base.value} ${base.value} 0 1 1 ${-2*base.value} 0 a ${base.value} ${base.value} 0 1 1 ${2*base.value} 0 Z`);
const flat = computed(() => ['columns', 'bars', 'wave'].includes(mode.value));
const columnStep = computed(() => 100 / Math.max(1, axisCount.value));
const rimAngle = computed(() => 180 * Math.max(0, Math.min(1, rim.value?.pointFraction ?? 0)));
const flatExtent = computed(() => Math.ceil(Math.max(34, ...departures.value.map(n => 100*Math.abs(n)+2))));
const viewBox = computed(() => mode.value === 'columns' ? '0 0 106 73'
  : flat.value ? `0 ${-flatExtent.value} 106 ${2*flatExtent.value}` : '-53 -53 106 106');

function outline(values: number[]) {
  if (!values.length) return '';
  return values.map((value, i) => {
    const p = polar(0, 0, Math.max(0, Math.min(1, value)) * radius, 360 * i / values.length);
    return `${i ? 'L' : 'M'}${p.x.toFixed(4)} ${p.y.toFixed(4)}`;
  }).join(' ') + ' Z';
}

function waveform(positive: boolean) {
  const points = wave.value.map((y, i) => `L ${3+100*i/Math.max(1,wave.value.length-1)} ${-100*(positive ? Math.max(0,y) : Math.min(0,y))}`);
  return `M 3 0 ${points.join(' ')} L 103 0 Z`;
}
</script>

<template>
  <svg :viewBox="viewBox" role="img" :aria-label="radar ? 'Cluster mean and standard deviation glyph' : 'Cluster mean deviation glyph'"
    xmlns="http://www.w3.org/2000/svg">
    <template v-if="flat">
      <template v-if="radar">
        <g v-for="(mean,i) in radar.mean" :key="i" :transform="`translate(${3+i*columnStep},0)`">
          <rect :x="0" :y="71-radar.lower[i]*65" :width="columnStep-1" :height="radar.lower[i]*65" fill="#e2e1e2" />
          <rect data-spread :x="0" :y="71-radar.upper[i]*65" :width="columnStep-1"
            :height="(radar.upper[i]-radar.lower[i])*65" :fill="values.colors?.[i] ?? '#f4864c'" />
          <line data-mean :x2="columnStep-1" :y1="71-mean*65" :y2="71-mean*65" stroke="#252525" />
        </g>
        <path d="M3 71H103" stroke="#222" />
      </template>
      <template v-else>
        <template v-if="mode === 'bars'">
          <rect v-for="(value,i) in departures" :key="i" data-departure :x="3+i*columnStep"
            :y="Math.min(0,-100*value)" :width="columnStep-1" :height="100*Math.abs(value)"
            :fill="values.colors?.[i] ?? '#f4864c'" />
        </template>
        <template v-else>
          <path data-positive :d="waveform(true)" fill="#e590a9" />
          <path data-negative :d="waveform(false)" fill="#397aa6" />
        </template>
        <path d="M3 0H103" stroke="#222" />
      </template>
    </template>
    <template v-else>
    <g fill="none" stroke="#c8c8ca" stroke-width="1.6">
      <circle :r="radius" />
      <line v-for="({ x, y }, i) in axes" :key="i" data-axis :x2="x" :y2="y" />
    </g>
    <template v-if="radar">
      <path data-spread :d="`${outline(radar.upper)} ${outline(radar.lower)}`" fill="#f4864c" fill-rule="evenodd" />
      <path data-mean :d="outline(radar.mean)" fill="none" stroke="#262322" stroke-width="1.12" />
    </template>
    <template v-else>
      <path v-if="mode === 'line'" data-departure :d="outline(departures.map(n => relativeBaseline + n))"
        fill="none" stroke="#f4864c" stroke-width="2.15" />
      <template v-else>
        <path data-positive :d="`${outline(z.map(n => relativeBaseline + Math.max(0, n)))} ${baseline}`" fill="#e590a9" fill-rule="evenodd" />
        <path data-negative :d="`${baseline} ${outline(z.map(n => relativeBaseline + Math.min(0, n)))}`" fill="#397aa6" fill-rule="evenodd" />
      </template>
      <circle :r="base" fill="none" stroke="#c8c8ca" stroke-width="1.45" />
    </template>
    <circle v-if="rim?.selected || rimAngle === 180" data-point-rim :r="radius" fill="none" stroke="#eb3930" stroke-width="2.5" />
    <path v-else-if="rimAngle > 0" data-point-rim :d="annularPath(0,0,50.25,47.75,-rimAngle,rimAngle)" fill="#eb3930" />
    </template>
  </svg>
</template>
