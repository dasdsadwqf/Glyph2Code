<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { beatBand, duffyDisplayViewport, flagellum, velocityPath, type DuffyData } from './duffy';
import { bandPath, jointPoint } from '../_shared/mcdaRotation';

const props=defineProps<{data:DuffyData;fitViewport?:boolean}>();
const layers=computed(() => [0,1,2].map((i) => props.data.velocity[i] || 0));
const tail=computed(() => flagellum(props.data.zeroRadius,props.data.tail.length,props.data.tail.angle,props.data.tail.markers));
const base = computed(() => props.data.zeroRadius);
const stroke = computed(() => base.value*.105);
const group = ref<SVGGElement>();
const fitted = ref<number[]>();
watch([()=>props.fitViewport,()=>props.data,group],([enabled,data,mark]) => {
  fitted.value = enabled && mark ? duffyDisplayViewport(data,mark.getBBox()) : undefined;
},{deep:true,flush:'post'});
const viewBox = computed(() => (fitted.value ?? props.data.view).join(' '));
</script>

<template>
  <svg :viewBox="viewBox" role="img" aria-label="Duffy motion glyph">
    <g ref="group" :transform="'scale('+data.scale+')'" data-display-scale>
      <path data-beat :d="beatBand(layers[0],12,data.beat)" fill="#d0d1d1" />
      <path data-vsl-fill v-if="layers[2]>base" :d="bandPath([0,0],layers[2],base,[210,510])" :fill="data.vslColor" />
      <path v-for="(radius,i) in layers" :key="i" :data-radius="i" :d="velocityPath(radius)" fill="none"
        :stroke="['#8b9290','#222624',data.vslColor][i]" :stroke-width="stroke*(i===1 ? 1.2 : .9)" />
      <circle data-base :r="base" fill="#d4d4d3" stroke="#777" :stroke-width="stroke*.6" />
      <path v-if="data.deviation!==null" data-deviation :d="bandPath([0,0],base,0,[-data.deviation/2,data.deviation/2])" fill="#fff" opacity=".9" />
      <path :d="'M'+(-base)+' 0H'+base" stroke="white" :stroke-width="stroke*.65" />
      <path data-lateral :d="'M'+(-layers[0]-data.lateral)+' 0H'+(-layers[0])+'M'+layers[0]+' 0H'+(layers[0]+data.lateral)"
        stroke="#333" :stroke-width="stroke" />
      <path v-if="data.direction" :d="['M',...jointPoint(0,layers[0]+base*.9,[0,0]),'L',-base*.34,-layers[0]-base*.26,
        'H',base*.34,'Z'].join(' ')" fill="black" />
      <path v-if="data.tail.fan>0" data-tail-fan :d="bandPath(tail.base,data.tail.fanLength,0,[180-data.tail.fan/2,180+data.tail.fan/2])"
        fill="#c4c5c4" stroke="#979998" :stroke-width="stroke*.65" />
      <line data-tail :x1="tail.base[0]" :y1="tail.base[1]" :x2="tail.end[0]" :y2="tail.end[1]"
        :stroke-width="data.tail.width" stroke="#171717" />
      <circle v-for="([x,y],i) in tail.markers" :key="i" data-marker :cx="x" :cy="y" :r="base*.27"
        :fill="data.tail.color" stroke="#27282c" :stroke-width="stroke" />
      <ellipse data-head :rx="data.head.width/2" :ry="data.head.height/2" :transform="'rotate('+data.head.rotation+')'"
        :fill="data.head.fill" stroke="#384747" :stroke-width="stroke*.8" />
    </g>
  </svg>
</template>
