<script setup lang="ts">
import { computed } from 'vue';
import { sensitivityProjectionGeometry,sensitivityProjectionViewport,type SensitivityProjectionInput } from './sensitivity-projection';

const props=defineProps<{data:SensitivityProjectionInput;fitViewport?:boolean}>();
const g=computed(()=>sensitivityProjectionGeometry(props.data));
const viewport=computed(()=>props.fitViewport && props.data.inputKind==='record'
  ? sensitivityProjectionViewport(g.value) : [0,0,...g.value.frame] as const);
const points=(vertices:readonly (readonly number[])[])=>vertices.map(p=>p.join(',')).join(' ');
</script>

<template>
  <svg :viewBox="viewport.join(' ')" role="img" aria-label="Sensitivity projection glyph" xmlns="http://www.w3.org/2000/svg"
    overflow="hidden" :data-input-kind="data.inputKind" :data-sensitivity-state="g.state" :data-sensitivity-variant="data.variant">
    <polygon v-if="g.vertices.length>=3" :points="points(g.vertices)" :fill="g.fill" :stroke="g.outline"
      :stroke-width="data.variant==='star'?g.outlineWidth:0" data-sensitivity-role="face" />
    <polyline v-else-if="g.vertices.length===2" :points="points(g.vertices)" fill="none" :stroke="g.outline"
      :stroke-width="g.outlineWidth" data-sensitivity-role="face" />
    <line v-for="ray in g.rays" :key="ray.id" :x1="ray.from[0]" :y1="ray.from[1]" :x2="ray.to[0]" :y2="ray.to[1]"
      :stroke="ray.ink" :stroke-width="ray.width" data-sensitivity-role="ray" />
    <circle v-if="g.state!=='unknown'" :cx="g.center[0]" :cy="g.center[1]" :r="g.radius" :fill="g.pointInk"
      data-sensitivity-role="point" />
    <text v-else :x="g.center[0]" :y="g.center[1]+6" font-size="18" text-anchor="middle">?</text>
    <g v-if="g.annotation" data-sensitivity-role="source-annotation">
      <line :x1="g.annotation.shaft.from[0]" :y1="g.annotation.shaft.from[1]" :x2="g.annotation.shaft.to[0]"
        :y2="g.annotation.shaft.to[1]" :stroke="g.annotation.shaft.ink" :stroke-width="g.annotation.shaft.width" />
      <polygon v-for="(head,i) in g.annotation.heads" :key="i" :points="points(head)" :fill="g.annotation.shaft.ink"
        :stroke="g.annotation.shaft.ink" :stroke-width="g.annotation.shaft.width/2" />
      <text v-if="!g.printedLabels?.length" :x="g.annotation.baseline[0]" :y="g.annotation.baseline[1]" :font-size="g.annotation.fontSize"
        font-family="Times New Roman, serif" fill="#231f20">{{ g.annotation.text }}</text>
    </g>
    <g v-if="g.printedLabels?.length" data-sensitivity-role="source-printed-labels" aria-hidden="true">
      <path v-for="label in g.printedLabels" :key="label.operator" :d="label.path" :fill="label.fill" />
    </g>
  </svg>
</template>
