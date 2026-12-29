<script lang="ts">
import design from './flower-design.json';
export type FlowerModel = keyof typeof design.models;
</script>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  lengths: readonly number[];
  model: FlowerModel;
  background?: string;
  ring?: number;
  hideCenter?: boolean;
}>();
const rotations = [180, -90, 0, 90];
const fill = computed(() => `rgb(${design.models[props.model].join(', ')})`);
const petals = computed(() => rotations.map((rotation, i) => {
  const value = props.lengths[i];
  const length = Number.isFinite(value) ? Math.max(0, value) : 0;
  const [a,b] = design.controlPoints;
  const [xa,ya,xb,yb] = [a[0],a[1],b[0],b[1]].map(v => v*length);
  return {
    rotation,length,
    path: `M0 0 C${-xa} ${ya} ${-xb} ${yb} 0 ${length} C${xb} ${yb} ${xa} ${ya} 0 0Z`,
  };
}));
const extent = computed(() => Math.max(34,2.1*Math.max(...petals.value.map(p => p.length))));
</script>

<template>
  <svg :viewBox="`${-extent/2} ${-extent/2} ${extent} ${extent}`" role="img" aria-label="MAICO rhythm metric petal glyph">
    <rect :x="-extent/2" :y="-extent/2" :width="extent" :height="extent" :fill="background || '#fff'" />
    <circle v-if="ring" :r="ring" fill="none" stroke="#a2a2a2" stroke-width=".45" />
    <path v-for="(petal,i) in petals" :key="i" :d="petal.path" :fill="fill"
      :transform="`rotate(${petal.rotation})`" :data-petal="i" />
    <circle v-if="!hideCenter" r="1.75" fill="#808080" />
  </svg>
</template>
