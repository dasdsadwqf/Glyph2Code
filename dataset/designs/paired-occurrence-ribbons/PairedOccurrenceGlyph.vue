<script setup lang="ts">
import { computed, useId } from 'vue';
import { pairedOccurrenceGeometry, type PairedOccurrenceData } from './paired-occurrence';

const props = defineProps<{ data: PairedOccurrenceData }>();
const identity = useId();
const result = computed(() => {
  try {
    const marks = pairedOccurrenceGeometry(props.data);
    const boundary = props.data.layout.quadraticTails ? [...marks.bars, ...marks.caps] : [...marks.caps, ...marks.bars];
    return { marks, boundary, error: null };
  } catch (error) {
    return { marks: null, boundary: [], error: error instanceof Error ? error.message : 'Invalid paired record' };
  }
});
</script>

<template>
  <p v-if="result.error" role="alert">{{ result.error }}</p>
  <svg v-else-if="result.marks" :viewBox="`0 0 ${data.frame.join(' ')}`" role="img"
    aria-label="Paired category ribbon glyph" data-paired-occurrence :data-input-kind="data.inputKind"
    :data-record-state="result.marks.status">
    <defs>
      <linearGradient v-for="from in [0,1]" :key="from" :id="`${identity}-pair-${from}`"
        gradientUnits="userSpaceOnUse" :x1="result.marks.bounds[0]" :x2="result.marks.bounds[1]" y1="0" y2="0">
        <stop offset="0" :stop-color="data.layout.palette[from]" />
        <stop offset="1" :stop-color="data.layout.palette[1-from]" />
      </linearGradient>
    </defs>
    <template v-for="mark in result.boundary" :key="`${mark.side}-${mark.category}-${'path' in mark}`">
      <path v-if="'path' in mark" :d="mark.path"
        :fill="data.layout.palette[2]" data-pair-role="unpaired" :data-category="mark.category" :data-endpoint="mark.side" />
      <rect v-else :x="mark.x" :y="mark.y" :width="data.layout.barWidth" :height="mark.height" :fill="data.layout.palette[mark.category]"
        data-pair-role="margin" :data-category="mark.category" :data-endpoint="mark.side" />
    </template>
    <polygon v-for="link in result.marks.links" :key="`${link.from}-${link.to}`" :points="link.points"
      :fill="link.from===link.to?data.layout.palette[link.from]:`url(#${identity}-pair-${link.from})`"
      data-pair-role="paired" :data-from="link.from" :data-to="link.to" />
    <text v-if="result.marks.status==='unknown'||result.marks.status==='empty'" x="50%" y="50%"
      dominant-baseline="middle" text-anchor="middle" data-pair-role="record-status">
      {{ result.marks.status === 'unknown' ? 'Unknown record' : 'No paired items' }}
    </text>
  </svg>
</template>
