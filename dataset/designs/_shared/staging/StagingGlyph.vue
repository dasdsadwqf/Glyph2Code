<script setup lang="ts">
import { computed } from 'vue';
import { fanSector } from '../biofabric-motif';
import { stageSectors, type StagingData } from './stagingGlyph';

const props = defineProps<{ data: StagingData }>();
const viewBox = computed(() => '0 0 '+props.data.reference.slice(2).join(' '));
const origin = computed(() => `translate(${props.data.center.join(' ')})`);
const sectors = computed(() => stageSectors(props.data.sectors,props.data.radius));
const width = computed(() => props.data.radius * .023);

function guide(angle: number) {
  const direction = angle*Math.PI/180;
  return [props.data.radius*Math.cos(direction),props.data.radius*Math.sin(direction)];
}
</script>

<template>
  <svg :viewBox="viewBox" role="img" aria-label="Staging node glyph">
    <g :transform="origin">
      <circle :r="data.radius" fill="white" />
      <g v-for="(sector,i) in sectors" :key="i" data-staging-sector="">
        <path v-if="sector.radius>0" data-staging-display="" :d="fanSector(sector.radius,sector.angle,sector.sweep)"
          fill="#222" />
        <path v-if="sector.clinical>0" data-staging-clinical="" :d="fanSector(sector.clinical,sector.angle,sector.sweep)"
          fill="#126e81" />
        <path v-if="sector.estimated>0" data-staging-estimated="" :d="fanSector(sector.estimated,sector.angle,sector.sweep)"
          fill="#d7c32c" />
        <line v-if="sectors.length>2" :x2="guide(sector.angle)[0]" :y2="guide(sector.angle)[1]"
          stroke="#999" stroke-opacity=".6" :stroke-width="width*.78" />
      </g>
      <circle v-if="data.centerStyle!=='none'" data-staging-center="" :r="data.radius*data.centerRatio"
        :fill="data.centerStyle==='cutout' ? 'white' : '#1686a0'"
        :fill-opacity="data.centerStyle==='cutout' ? 1 : .32" />
      <circle :r="data.radius" fill="none" stroke="#383838" :stroke-width="width" />
      <g v-if="data.ringArrow" :transform="`scale(${data.radius})`" fill="#777">
        <path d="M .14 -1.10 A 1.105 1.105 0 1 1 -.56 -.95" fill="none" stroke="#777" stroke-width=".034" />
        <path d="M -.50 -.99 L -.65 -.98 L -.59 -.88 Z" />
      </g>
    </g>
  </svg>
</template>
