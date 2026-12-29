<script setup lang="ts">
import { computed } from 'vue';
import { chartSectors, sectorArc, type ChartSeerData } from '../_shared/chartseer';

const props = defineProps<{ data: ChartSeerData }>();
const sectors = computed(() => chartSectors(props.data.fields));
</script>

<template>
  <svg class="chartseer-glyph" :viewBox="`0 ${data.occluded ? -3 : 0} ${data.frame[0]} ${data.frame[1]+(data.occluded ? 3 : 0)}`"
    role="img" aria-label="ChartSeer chart summary">
    <rect :y="data.occluded ? -3 : 0" width="100%" height="100%" fill="white" />
    <circle :cx="data.center[0]" :cy="data.center[1]" r="10.15" fill="white" />
    <circle v-if="data.selected" :cx="data.center[0]" :cy="data.center[1]" r="11.2"
      fill="none" stroke="#121212" stroke-width="1.15" />
    <circle v-if="sectors.length === 1" :cx="data.center[0]" :cy="data.center[1]" r="8.2"
      fill="none" :stroke="sectors[0].color" stroke-width="3.15" class="chartseer-sector" />
    <template v-else>
      <path v-for="(sector,index) in sectors" :key="index" class="chartseer-sector"
        :d="sectorArc(data.center[0],data.center[1],8.2,sector.start,sector.end)"
        fill="none" :stroke="sector.color" stroke-width="3.15" />
    </template>
    <text :x="data.center[0]" :y="data.center[1]+.6" text-anchor="middle" dominant-baseline="central"
      font-family="Arial, sans-serif" font-size="11.4" fill="#181818" class="chartseer-mark">{{ data.mark }}</text>
    <rect :x="data.center[0]+6.7" :y="data.center[1]+6.7" width="8.3" height="8.3" fill="#0e0e0e" />
    <text :x="data.center[0]+10.85" :y="data.center[1]+10.85" text-anchor="middle" dominant-baseline="central"
      font-family="Arial, sans-serif" font-size="7.7" font-weight="bold" fill="white"
      class="chartseer-author">{{ data.author }}</text>
  </svg>
</template>
