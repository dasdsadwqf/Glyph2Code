<script setup lang="ts">
import { computed } from 'vue';
import { projectFieldArrow } from '../field-arrow';
import WindBarbRecordGlyph from '../../wind-barb/WindBarbRecordGlyph.vue';
import WindArrowRecordGlyph from './WindArrowRecordGlyph.vue';
import type { WindBarbData } from '../wind-barb-record';
import type { WindArrowRecordData } from './wind-arrow-record';

const props = withDefaults(defineProps<{
  kind: 'arrow' | 'barb' | 'hedgehog' | 'barb-record' | 'arrow-record';
  bearing?: number;
  magnitude?: number;
  referenceMagnitude?: number;
  data?: WindBarbData;
  arrowRecord?: WindArrowRecordData;
}>(), { bearing: 0, magnitude: 0 });
const strength = computed(() => Number.isFinite(props.magnitude) ? Math.max(0,props.magnitude) : 0);
const arrow = computed(() => projectFieldArrow(props.bearing,props.magnitude,props.kind==='hedgehog'));
const weight = computed(() => props.kind==='hedgehog' ? 3.8 : 1.82);
const flags = computed(() => {
  const speed = Math.min(25, Math.round(strength.value/5)*5);
  const full = Math.floor(speed/10);
  return Array.from({ length: full+(speed%10 ? 1 : 0) }, (_, i) => ({ x: 12-3*i, length: i<full ? 6 : 3 }));
});
const extent = computed(() => {
  const reference = props.referenceMagnitude ?? strength.value;
  if (props.kind==='hedgehog') return Math.max(65,reference+9,strength.value+9);
  return props.kind==='arrow' ? Math.max(8,2.25*Math.max(5,reference-5,strength.value-5)) : 29;
});
</script>

<template>
  <WindBarbRecordGlyph v-if="kind === 'barb-record'" :data="data as WindBarbData" />
  <WindArrowRecordGlyph v-else-if="kind === 'arrow-record' && arrowRecord" :data="arrowRecord" />
  <svg v-else :viewBox="`${-extent/2} ${-extent/2} ${extent} ${extent}`" role="img"
    :aria-label="kind === 'hedgehog' ? 'Hedgehog vector arrow glyph' : 'Wind field direction and strength glyph'">
    <g :transform="`rotate(${arrow.angle})`" fill="none" stroke="#000" stroke-linecap="round" data-channel="wind-bearing">
      <template v-if="kind !== 'barb'">
        <line :x1="arrow.tail" y1="0" :x2="arrow.tip" y2="0" :stroke-width="weight" data-channel="wind-length" />
        <polyline :points="`${arrow.base},${-arrow.halfWidth} ${arrow.tip},0 ${arrow.base},${arrow.halfWidth}`"
          :stroke-width="weight" />
      </template>
      <template v-else>
        <line x1="0" y1="0" x2="12" y2="0" stroke-width="1" />
        <line v-for="flag in flags" :key="flag.x" :x1="flag.x" :x2="flag.x" y1="0" :y2="flag.length"
          stroke-width="1" data-wind-flag />
      </template>
    </g>
  </svg>
</template>
