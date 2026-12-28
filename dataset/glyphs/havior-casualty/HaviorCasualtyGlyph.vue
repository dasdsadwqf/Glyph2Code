<script setup lang="ts">
import { computed } from 'vue';
import { annularPath } from '../_shared/smartadp';
import { casualtyGeometry, casualtyNames, type CasualtyData } from './havior-casualty';

const props = defineProps<{ data: CasualtyData }>();
const shape = computed(() => casualtyGeometry(props.data));
</script>

<template>
  <svg role="img" aria-label="Havior 伤亡 glyph" :viewBox="data.frame.join(' ')">
    <template v-for="(sector, i) in shape.sectors" :key="i">
      <g v-if="sector.end > sector.start" :data-casualty="i" :fill="sector.fill">
        <title>{{ casualtyNames[i] }}</title>
        <circle v-if="sector.end-sector.start >= 359.999" :cx="shape.cx" :cy="shape.cy"
          :r="(sector.radius+sector.inner)/2" fill="none" :stroke="sector.fill"
          :stroke-width="sector.radius-sector.inner" />
        <path v-else :d="annularPath(shape.cx, shape.cy, sector.radius, sector.inner, sector.start, sector.end)" />
      </g>
    </template>
    <template v-if="data.mode === 'target'">
      <circle v-for="radius in [10,16,22]" :key="radius" :cx="shape.cx"
        :cy="shape.cy" :r="radius" stroke="#1c1c1c" stroke-width=".4" fill="none" />
    </template>
    <circle :cx="shape.cx" :cy="shape.cy" :r="shape.core" :fill="shape.coreFill" />
  </svg>
</template>
