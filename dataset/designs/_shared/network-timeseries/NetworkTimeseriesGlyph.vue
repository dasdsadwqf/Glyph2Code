<script setup lang="ts">
import { computed } from 'vue';
import { nodeColor, sampleFill, timeSeriesPoints, type NetworkTimeseriesData } from '../networkTimeseries';

const props = defineProps<{ data: NetworkTimeseriesData }>();
const viewport = computed(() => '0 0 '+props.data.reference.slice(2).join(' '));
const transform = computed(() => `translate(${props.data.anchor.join(' ')})`);
const appearance = computed(() => {
  const data = props.data;
  return data.mode === 'node'
    ? { fill: nodeColor(data.value,data.saturation,data.lightness), stroke: '#777', strokeWidth: data.outline } : {};
});
const points = computed(() => {
  const d = props.data;
  if (d.mode==='node') return '';
  return timeSeriesPoints(d.values,d.width-d.leftPadding,d.height).map(([x,y])=>[x+d.leftPadding,y].join(',')).join(' ');
});
</script>

<template>
  <svg :viewBox="viewport" role="img" aria-label="Temporal network glyph">
    <g :transform="transform">
      <g v-if="data.mode==='node'" data-network-node="" v-bind="appearance">
        <ellipse v-if="data.shape==='ellipse'" :rx="data.width/2" :ry="data.height/2" />
        <rect v-else-if="data.shape==='rectangle'" :x="-data.width/2" :y="-data.height/2"
          :width="data.width" :height="data.height" />
        <polygon v-else :points="`0,${-data.height/2} ${data.width/2},0 0,${data.height/2} ${-data.width/2},0`" />
      </g>
      <template v-else>
        <rect :width="data.width" :height="data.height" fill="#f5f5dc" />
        <rect :y="-data.header" :width="data.width" :height="data.header" fill="#d0d0d0" />
        <text :x="data.width/2" :y="-data.header*.27" :font-size="data.header*.73"
          text-anchor="middle" font-family="sans-serif">{{ data.name }}</text>
        <g v-if="data.mode!=='line'">
          <rect v-for="(value,i) in data.values" :key="i" data-time-bin="" :x="i*data.width/data.values.length"
            :width="data.width/data.values.length" :height="data.height" :fill="sampleFill(value,data.slope)"
            stroke="#fff" stroke-width=".5" stroke-opacity=".5" />
        </g>
        <g v-if="data.mode!=='heat'">
          <path :d="`M ${data.leftPadding},0 V ${data.height} M ${data.leftPadding},${data.height/2} H ${data.width}`"
            fill="none" stroke="#878370" />
          <text :x="data.leftPadding+1" :y="data.header*.36" font-family="sans-serif"
            :font-size="data.header*.36" fill="#686848">10</text>
          <text :x="data.leftPadding+1" :y="data.height-1" font-family="sans-serif"
            :font-size="data.header*.36" fill="#686848">-10</text>
          <polyline data-time-line="" :points="points" fill="none" stroke="#3437ec"
            :stroke-width="Math.max(.8,data.width/145)" />
        </g>
      </template>
    </g>
  </svg>
</template>
