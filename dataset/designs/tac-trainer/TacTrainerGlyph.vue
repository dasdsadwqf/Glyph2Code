<script setup lang="ts">
import {computed} from 'vue';
import {tacTrainerGeometry,type TacTrainerData} from './tac-trainer';
const props=defineProps<{data:TacTrainerData}>();
const model=computed(()=>tacTrainerGeometry(props.data));
</script>
<template>
 <svg :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="Tac-Trainer stroke dial glyph">
  <rect :width="data.frame[0]" :height="data.frame[1]" fill="white" />
  <circle v-if="data.highlighted" :cx="data.center[0]" :cy="data.center[1]" :r="data.radius*1.27" :fill="model.colors.background" data-tac-highlight />
  <circle v-if="data.selected" :cx="model.selection.center[0]" :cy="model.selection.center[1]" :r="model.selection.radius" fill="none" :stroke="model.colors.selection" :stroke-width="model.selection.width" data-tac-selection />
  <g v-for="name in (['speed','spin'] as const)" :key="name" :fill="model.colors[name]" :data-tac-ring="name">
   <template v-for="(arc,i) in model[name]" :key="i">
    <path :d="arc.path" />
    <circle v-if="arc.roundStart" :cx="arc.startCap.x" :cy="arc.startCap.y" :r="arc.capRadius" />
    <circle v-if="arc.roundEnd" :cx="arc.endCap.x" :cy="arc.endCap.y" :r="arc.capRadius" />
   </template>
  </g>
  <path v-for="(arc,i) in model.position" :key="i" :d="arc.path" :fill="arc.active?model.colors.active:model.colors.inactive" :data-tac-position="i" />
  <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.radius*model.layout.labelRadius" :fill="model.labelFill" stroke="#c7c9c9" :stroke-width="data.radius*.035" />
  <text :x="data.center[0]" :y="data.center[1]+data.radius*(model.layout.labelBaseline??model.layout.fontSize*.34)" text-anchor="middle" font-family="Arial,sans-serif" :font-size="data.radius*model.layout.fontSize" fill="#242424" data-tac-label>{{ model.label }}</text>
 </svg>
</template>
