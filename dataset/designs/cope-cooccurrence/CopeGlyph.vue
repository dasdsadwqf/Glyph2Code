<script setup lang="ts">
import { computed } from 'vue';
import { annularPath } from '../_shared/smartadp';
import { layoutCopeGlyph, type CopeData } from './cope';
import CopeRecordGlyph from './CopeRecordGlyph.vue';
import type { CopeRecordData } from './cope-record';

const props = defineProps<{ data: CopeData | CopeRecordData }>();
const recordData = computed(() => 'inputKind' in props.data ? props.data : null);
const legacyData = computed(() => recordData.value ? null : props.data as CopeData);
const mark = computed(() => legacyData.value ? layoutCopeGlyph(legacyData.value) : null);
</script>

<template>
  <CopeRecordGlyph v-if="recordData" :data="recordData" />
  <svg v-else-if="legacyData && mark" role="img" aria-label="COPE co-occurrence" :viewBox="`0 0 ${legacyData.frame.join(' ')}`">
    <path :d="`M ${legacyData.center[0]} ${legacyData.stemStart} V ${legacyData.center[1]}`" fill="none"
      stroke="#cfcfcf" :stroke-width="legacyData.stemWidth" />
    <rect v-for="(bar, row) in mark.bars" :key="row" :x="bar.x" :y="bar.y"
      :width="bar.width" :height="legacyData.barHeight" :fill="bar.color" data-cope-bar />
    <circle v-if="legacyData.ringFraction >= .999" :cx="legacyData.center[0]" :cy="legacyData.center[1]"
      :r="mark.radius + legacyData.ringWidth / 2" fill="none" stroke="#ef8961" :stroke-width="legacyData.ringWidth"
      data-cope-ring />
    <path v-else-if="legacyData.ringFraction > 0" :d="annularPath(...legacyData.center,
      mark.radius + legacyData.ringWidth, mark.radius, -90, mark.endAngle)" fill="#ef8961" data-cope-ring />
    <circle :cx="legacyData.center[0]" :cy="legacyData.center[1]" :r="mark.radius" :fill="mark.diskFill"
      data-cope-disk />
  </svg>
</template>
