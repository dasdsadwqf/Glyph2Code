<script setup lang="ts">
import { computed, useId } from 'vue';
import { handleGeometry, type EditHandle, type HandleArrow } from './edit-handle';

const props = defineProps<{ data: EditHandle; fitViewport?: boolean }>();
const id = `handle-${useId()}`;
const shape = computed(() => handleGeometry(props.data,props.fitViewport));
const tones = {
  blue: ['#6663a7','#9696c7','#4b498c'],
  green: ['#469b42','#75bf6a','#33812b'],
  red: ['#c35c59','#ed8c83','#913e42'],
};
const color = (role: HandleArrow['role']) => role==='cross' ? 'green' : role==='depth' ? 'red' : 'blue';
</script>

<template>
  <svg :viewBox="shape.viewBox.join(' ')" role="img" aria-label="Simulation parameter handle">
    <defs>
      <radialGradient :id="`${id}-sphere`" cx=".66" cy=".26" r=".82">
        <stop offset="0" stop-color="#fff" />
        <stop offset=".36" stop-color="#f8f8f8" />
        <stop offset=".72" stop-color="#c5c5c5" />
        <stop offset="1" stop-color="#757575" />
      </radialGradient>
      <linearGradient v-for="(colors,key) in tones" :id="`${id}-${key}`" :key="key" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" :stop-color="colors[0]" />
        <stop offset=".32" :stop-color="colors[1]" />
        <stop offset="1" :stop-color="colors[2]" />
      </linearGradient>
    </defs>
    <g v-for="(bracket,index) in shape.brackets" :key="index" data-edit-bracket>
      <polyline :points="bracket.points.map(p=>p.join(',')).join(' ')" :stroke-width="bracket.width"
        fill="none" stroke="#d9517f" stroke-linejoin="round" stroke-linecap="round" />
      <polyline :points="bracket.points.map(([x,y])=>[x,y-bracket.width*.10].join(',')).join(' ')" :stroke-width="bracket.width*.62"
        fill="none" stroke="#f37098" stroke-linejoin="round" stroke-linecap="round" />
    </g>
    <circle :cx="shape.center[0]" :cy="shape.center[1]" :r="data.radius" :fill="`url(#${id}-sphere)`" data-edit-position />
    <g v-for="(arrow,index) in shape.arrows" :key="index"
      :transform="`translate(${arrow.tail[0]} ${arrow.tail[1]}) rotate(${arrow.bearing})`"
      :fill="`url(#${id}-${color(arrow.role)})`" :data-edit-arrow="arrow.role">
      <path :d="arrow.shaft" />
      <path v-if="arrow.hasTip" :d="arrow.head" :transform="`translate(${arrow.shaftLength} 0)`" />
    </g>
  </svg>
</template>
