<script setup lang="ts">
import { computed } from 'vue';
import { annularPath } from '../smartadp';
import { projectEgoRing, schematicAlterColors, transitionStrokes, type EgoAlternative, type EgoTransition } from '../ego-slider';

const props = defineProps<{ values: EgoAlternative | EgoTransition }>();
const strokes = computed(() => 'amount' in props.values
  ? transitionStrokes(props.values.mode, props.values.amount, props.values.strength, props.values.marks, props.values.shares) : []);
const sectors = computed(() => 'alters' in props.values ? projectEgoRing(1,0,props.values.alters).sectors : []);
const outer = computed(() => 'radius' in props.values
  ? props.values.mode === 'side-bars' ? props.values.radius : props.values.first : 0);
const center = computed(() => 'density' in props.values && props.values.mode === 'diverging'
  ? `color-mix(in srgb, ${props.values.density < 0 ? '#7a65a8' : '#fad6af'} ${Math.min(100, 100*Math.abs(props.values.density))}%, #fff)`
  : 'density' in props.values
    ? `color-mix(in srgb, #a4a1c9 ${40 + 60*Math.min(1,Math.max(0,props.values.density))}%, #fff)` : '#a4a1c9');
const transitionHeight = computed(() => Math.max(16,...strokes.value.map((s) =>
  Math.max(Math.abs(s.y1),Math.abs(s.y2))+s.width)));
const snapshotSize = computed(() => 'radius' in props.values
  ? Math.max(32,props.values.first,props.values.second,props.values.radius)+4 : 36);
</script>

<template>
  <svg v-if="'amount' in values" :viewBox="`-8 ${-transitionHeight} 116 ${2*transitionHeight}`"
    role="img" aria-label="egoSlider transition glyph">
    <line v-for="(stroke, i) in strokes" :key="i" :data-ego-stroke="i"
      :x1="stroke.x1" :x2="stroke.x2" :y1="stroke.y1" :y2="stroke.y2"
      :stroke-width="stroke.width" :stroke="stroke.color" :stroke-dasharray="stroke.dash ? '3 3' : undefined" />
  </svg>
  <svg v-else :viewBox="`${-snapshotSize} ${-snapshotSize} ${2*snapshotSize} ${2*snapshotSize}`"
    role="img" aria-label="egoSlider alternative snapshot glyph">
    <g :opacity="values.mode === 'opacity' ? Math.min(1, Math.max(0, values.density)) : 1">
      <template v-for="sector in sectors" :key="sector.index">
        <circle v-if="sectors.length === 1" :r="outer"
          :fill="schematicAlterColors[sector.index]" :data-ego-sector="sector.index" />
        <path v-else :d="annularPath(0, 0, outer, 0, sector.start, sector.end)"
          :fill="schematicAlterColors[sector.index]" stroke="#fff" stroke-width=".4" :data-ego-sector="sector.index" />
      </template>
    </g>
    <circle v-if="values.mode === 'opacity'" :r="values.second" stroke="#696b6e" stroke-width=".55" fill="none" data-ego-size />
    <circle v-if="values.mode === 'diverging'" :r="values.second" :fill="center" stroke="#fff" data-ego-size />
    <g v-if="values.mode === 'side-bars'">
      <line x1="-26" x2="-26" :y1="-values.first/2" :y2="values.first/2" :stroke="center" stroke-width="1.3" data-ego-size />
      <line x1="26" x2="26" :y1="-values.second/2" :y2="values.second/2" :stroke="center" stroke-width="1.3" data-ego-size />
    </g>
  </svg>
</template>
