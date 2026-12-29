<script setup lang="ts">
import CoiVisFeatureMark from '../CoiVisFeatureMark.vue';
import { coiRadius, type CoiVisData } from '../coivis';
import { annularPath } from '../smartadp';

const { data } = defineProps<{ data: CoiVisData }>();
function heatColor(intensity: number) {
  return `rgb(${Math.round(225-116*intensity)} ${Math.round(241-53*intensity)} 250)`;
}
</script>

<template>
  <svg class="coivis-glyph" :viewBox="`0 0 ${data.frame.join(' ')}`" role="img"
    :aria-label="data.mode==='concept' ? 'Time spent explaining a concept' : 'Learning state features'">
    <circle v-if="data.mode==='concept'" data-coi-duration :cx="data.center[0]" :cy="data.center[1]"
      :r="coiRadius(data.width,data.duration)" :fill="data.color" stroke="#3f4948" :stroke-width="data.stroke" />
    <g v-else-if="data.mode==='features'">
      <g v-if="data.lobes" data-coi-bubbles>
        <circle v-for="(lobe,index) in data.lobes" :key="`outer-${index}`" :cx="lobe.center[0]" :cy="lobe.center[1]"
          :r="lobe.radius" :fill="data.lobeColor ?? '#a5a5a3'" />
        <circle v-for="(lobe,index) in data.lobes" :key="`inner-${index}`" :cx="lobe.center[0]" :cy="lobe.center[1]"
          :r="lobe.radius-lobe.stroke" fill="white" />
      </g>
      <CoiVisFeatureMark v-for="(feature,index) in data.features" :key="index" :feature="feature" />
    </g>
    <g v-else :transform="`translate(${data.eye.center.join(' ')}) scale(${data.eye.radius})`">
      <circle v-if="data.eye.outline" :cx="data.eye.outline.center[0]" :cy="data.eye.outline.center[1]"
        :r="data.eye.outline.radius" fill="none" stroke="#a1a3a2" :stroke-width="data.eye.outline.stroke" />
      <path v-for="(cell,index) in data.eye.heat" :key="`heat-${index}`" data-coi-heat
        :d="annularPath(0,0,cell.outer,cell.inner,cell.start,cell.end)" :fill="heatColor(cell.intensity)" />
      <path v-for="(sector,index) in data.eye.sectors" :key="`sector-${index}`" data-coi-sector
        :d="annularPath(0,0,sector.outer,sector.inner,sector.start,sector.end)" :fill="sector.color" />
      <circle data-coi-eye-center r="1" :fill="data.eye.color" />
      <polyline data-coi-wave :points="data.eye.wave.map(point=>point.join(',')).join(' ')" fill="none"
        stroke="white" stroke-width=".07" stroke-linecap="round" stroke-linejoin="round" />
    </g>
  </svg>
</template>
