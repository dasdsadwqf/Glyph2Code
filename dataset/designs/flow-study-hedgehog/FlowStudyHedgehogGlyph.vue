<script setup lang="ts">
import { computed, useId } from 'vue';
import { flowStudyHedgehogGeometry, type FlowStudyHedgehogInput } from './flow-study-hedgehog';

const props=defineProps<{data:FlowStudyHedgehogInput}>();
const g=computed(()=>flowStudyHedgehogGeometry(props.data));
const id=useId();
</script>

<template>
  <svg :viewBox="`0 0 ${g.frame.join(' ')}`" role="img" aria-label="Planar flow hedgehog glyph"
    xmlns="http://www.w3.org/2000/svg" overflow="hidden" :data-input-kind="data.inputKind"
    :data-flow-study-state="g.state" :data-flow-study-variant="data.variant">
    <rect width="100%" height="100%" fill="#000000" data-flow-study-role="cell" />
    <rect v-if="g.paperPatch" :x="g.paperPatch.rect[0]" :y="g.paperPatch.rect[1]" :width="g.paperPatch.rect[2]"
      :height="g.paperPatch.rect[3]" :fill="g.paperPatch.color" data-flow-study-role="paper-patch" />
    <g v-if="g.state==='ready'" :transform="`translate(${g.origin.join(' ')}) rotate(${g.angle})`"
      data-flow-study-role="direction">
      <template v-if="data.variant==='taper'">
        <defs>
          <linearGradient :id="id+'-ramp'" gradientUnits="userSpaceOnUse" x1="0" y1="0" :x2="g.length" y2="0">
            <stop v-for="v in g.rampStops" :key="v.position" :offset="v.position"
              :stop-color="`rgb(${v.value},${v.value},${v.value})`" />
          </linearGradient>
          <linearGradient :id="id+'-cross'" x1="0%" x2="0%" y1="0%" y2="100%">
            <stop v-for="v in g.crossStops" :key="v.position" :offset="v.position" stop-color="white" :stop-opacity="v.opacity" />
          </linearGradient>
          <mask :id="id+'-mask'" maskUnits="userSpaceOnUse" x="0" :y="-g.shaftWidth/2"
            :width="g.length" :height="g.shaftWidth" style="mask-type:alpha">
            <rect x="0" :y="-g.shaftWidth/2" :width="g.length" :height="g.shaftWidth" :fill="`url(#${id}-cross)`" />
          </mask>
        </defs>
        <path :d="g.taperPath" :fill="`url(#${id}-ramp)`" :mask="`url(#${id}-mask)`" data-flow-study-role="taper" />
      </template>
      <template v-else>
        <line x1="0" y1="0" :x2="g.shaftEnd" y2="0" stroke="white" :stroke-width="g.shaftWidth"
          stroke-linecap="butt" data-flow-study-role="shaft" />
        <circle v-if="data.variant==='pin'" :cx="g.length" :r="g.pinRadius" fill="white" data-flow-study-role="pin" />
        <polygon v-else :points="g.headPoints" fill="white" data-flow-study-role="head" />
      </template>
    </g>
    <text v-else :x="g.frame[0]/2" :y="g.frame[1]/2+6" text-anchor="middle"
      font-size="18" fill="white">{{ g.state==='zero'?'0':'?' }}</text>
  </svg>
</template>
