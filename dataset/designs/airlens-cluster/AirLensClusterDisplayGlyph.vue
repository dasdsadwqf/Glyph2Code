<script setup lang="ts">
import { computed } from 'vue';
import { airLensClusterGeometry } from '../_shared/airlens';

type DisplayAxis = {
  meanAndPeakRadius: [number, number];
  peakPalettePosition: number;
  deviationBand: number;
  abnormal: boolean;
};
const props = defineProps<{
  data: {
    clusterSizeFraction: number;
    clusterPalettePosition: number;
    pollutants: [DisplayAxis, DisplayAxis, DisplayAxis, DisplayAxis, DisplayAxis, DisplayAxis];
    metrics: [number, number, number];
  };
}>();
const layout = {
  frame: [114,154],
  center: [57.45,60.25],
  radius: 41.25,
  ringWidth: 11.7,
  strokeWidth: .95,
  metricsBox: [20.5,120.5,75,30],
  metricsBarFraction: .76,
  showMetrics: true,
  showLabels: false,
  labelFontSize: 1,
  areaOpacity: .69,
  arcAngle: 24,
  curveTension: 1,
} as const;
const labels = ['PM2.5','PM10','SO2','NO2','CO','O3'];
const render = computed(() => airLensClusterGeometry({
  ...layout,
  clusterSize: props.data.clusterSizeFraction,
  maxClusterSize: 1,
  meanAQI: props.data.clusterPalettePosition,
  pollutants: props.data.pollutants.map((axis,i) => ({
    label: labels[i]!,
    mean: axis.meanAndPeakRadius[0],
    maxRadius: axis.meanAndPeakRadius[1],
    max: axis.peakPalettePosition,
    sd: (axis.deviationBand+.5)/6,
    abnormal: axis.abnormal,
  })),
  metrics: props.data.metrics,
}));
const { frame, center, radius, ringWidth, strokeWidth, areaOpacity } = layout;
const sizeInner = radius + 1.03;
const sizeWidth = computed(() => (ringWidth - 1.03) * props.data.clusterSizeFraction);
</script>

<template>
  <svg :viewBox="`0 0 ${frame.join(' ')}`" role="img" aria-label="AirLens pollution pattern cluster">
    <circle :cx="center[0]" :cy="center[1]" :r="radius" fill="#f7f7f7" />
    <circle :cx="center[0]" :cy="center[1]" :r="radius + ringWidth / 2"
      fill="none" stroke="#ededed" :stroke-width="ringWidth" />
    <circle v-if="sizeWidth > 0" :cx="center[0]" :cy="center[1]"
      :r="sizeInner + sizeWidth / 2" fill="none"
      :stroke="render.color" :stroke-width="sizeWidth" data-airlens-size />
    <circle v-for="n in 5" :key="n" :cx="center[0]" :cy="center[1]" :r="n * radius / 5"
      fill="none" stroke="#d9d9d9" :stroke-width="strokeWidth" />
    <line v-for="(a,i) in render.axes" :key="i" :x1="center[0]" :y1="center[1]"
      :x2="a.end.x" :y2="a.end.y" stroke="white" :stroke-width="1.1" />
    <path :d="render.shape" :fill="render.color" :opacity="areaOpacity" data-airlens-mean />
    <line v-for="(a,i) in render.maxima" :key="i" :x1="a.x1" :y1="a.y1" :x2="a.x2" :y2="a.y2"
      :stroke="a.color" :stroke-width="3.1" :data-airlens-max="i" />
    <path v-for="(a,i) in render.arcs" :key="i" :d="a.path" :fill="a.color"
      :stroke="a.abnormal ? '#383838' : 'none'" :stroke-width="2.15" :data-airlens-sd="i" />
    <rect v-for="(bar,i) in render.bars" :key="i" :x="bar.x" :y="bar.y"
      :width="bar.width" :height="bar.height" fill="#ccc" stroke="#333"
      :stroke-width="1.45" :stroke-dasharray="['','3 3','8 4'][i]" :data-airlens-metric="i" />
  </svg>
</template>
