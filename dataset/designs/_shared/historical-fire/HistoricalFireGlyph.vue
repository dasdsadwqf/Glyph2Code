<script setup lang="ts">
import { computed } from 'vue';
import { sectorArc } from '../chartseer';
import { visibleFireCountColor, windIndicator, type HistoricalFireData } from './historicalFire';

const props = defineProps<{ data: HistoricalFireData; autoExtent?: boolean }>();
const wind = computed(() => props.data.mode==='wind'
  ? windIndicator(props.data.bearing,props.data.length,props.data.radius) : null);
const viewBox = computed(() => {
  const { reference, center, radius } = props.data;
  const [, , width, height] = reference;
  if (!props.autoExtent || !wind.value) return `0 0 ${width} ${height}`;
  const [x, y] = center;
  const angle = wind.value.angle * Math.PI / 180;
  const tipX = x + wind.value.end * Math.cos(angle);
  const tipY = y + wind.value.end * Math.sin(angle);
  const pad = 2;
  const left = Math.min(0, x-radius-pad, tipX-pad);
  const top = Math.min(0, y-radius-pad, tipY-pad);
  const right = Math.max(width, x+radius+pad, tipX+pad);
  const bottom = Math.max(height, y+radius+pad, tipY+pad);
  return `${left} ${top} ${right-left} ${bottom-top}`;
});
</script>

<template>
  <svg :viewBox="viewBox" role="img" aria-label="Historical fire glyph">
    <g :transform="`translate(${data.center.join(' ')})`">
      <template v-if="data.mode==='wind' && wind">
        <circle :r="data.radius" fill="none" stroke="#63735a" stroke-width="2.3" />
        <path v-if="data.accent" :d="sectorArc(0,0,data.radius,184,316)"
          stroke="#17281d" stroke-width="4" fill="none" />
        <line :x1="data.radius-.7" :x2="wind.end" y1="0" y2="0" :transform="`rotate(${wind.angle})`"
          stroke="#142019" stroke-width="2.7" stroke-linecap="round" data-wind-line />
      </template>
      <g v-else-if="data.mode==='aggregate'" :transform="`scale(${data.radius})`" font-family="Georgia, serif">
        <path d="M0 0 H-1 A1 1 0 0 1 0 -1 Z" :fill="visibleFireCountColor(data.count)" data-fire-count-color />
        <path d="M0 0 V-1 A1 1 0 0 1 1 0 Z" :fill="data.hasLargeFire ? '#c6a6a5' : '#d8d6d3'" />
        <path d="M-1 0 H1 A1 1 0 0 1 -1 0 Z" fill="#c484eb" />
        <text x="-.43" y="-.21" text-anchor="middle" font-size=".39" fill="#3d2939" data-fire-count>{{ data.count }}</text>
        <g v-if="data.hasLargeFire" fill="#faf8f4" data-fire-severity>
          <path d="M.43 -.17 C.24 -.24 .20 -.39 .34 -.53 C.43 -.62 .48 -.68 .48 -.77 C.58 -.69 .65 -.56 .60 -.45 C.56 -.37 .48 -.37 .45 -.30 C.43 -.27 .43 -.22 .43 -.17Z" />
          <rect x=".21" y="-.16" width=".52" height=".047" />
        </g>
        <text x="0" y=".54" text-anchor="middle" font-size=".30" fill="#492956" data-fire-years>{{ data.startYear }}-{{ data.endYear }}</text>
      </g>
    </g>
  </svg>
</template>
