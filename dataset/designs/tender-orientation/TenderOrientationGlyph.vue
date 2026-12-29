<script setup lang="ts">
import { computed, useId } from 'vue';
import { tenderArcAngle, tenderOrientationFaces, type TenderOrientationData } from '../_shared/tender';

const props = defineProps<{ values: TenderOrientationData }>();
const gradient = useId();
const faces = computed(() => tenderOrientationFaces(props.values));
const arcs = computed(() => {
  const degrees = tenderArcAngle(props.values.firstFa,props.values.secondFa,props.values.rotation);
  if (degrees<1e-6) return [];
  const radians = degrees*Math.PI/180;
  const halfWidth = 47*Math.sin(radians);
  const height = 47*Math.cos(radians);
  return [-1,1].map(direction => {
    const edge = 96+direction*height;
    return `M0,96 L${-halfWidth},${edge} A47 47 0 0 ${direction<0 ? 1 : 0} ${halfWidth},${edge} Z`;
  });
});
</script>

<template>
  <svg class="semantic-glyph" viewBox="-49 -46 98 191" role="img" aria-label="Tender orientation difference">
    <defs>
      <linearGradient :id="gradient" gradientUnits="userSpaceOnUse" x1="0" y1="49" x2="0" y2="143">
        <stop offset="0" stop-color="#18866b" />
        <stop offset=".5" stop-color="#05241c" />
        <stop offset="1" stop-color="#18866b" />
      </linearGradient>
    </defs>
    <polygon v-for="(face, index) in faces" :key="index" :points="face.points" :fill="face.fill"
      :stroke="face.fill" stroke-width=".18" data-orientation-face />
    <path v-for="(arc, index) in arcs" :key="index" :d="arc" :fill="`url(#${gradient})`"
      stroke="#123a2e" stroke-width=".7" data-orientation-arc />
  </svg>
</template>
