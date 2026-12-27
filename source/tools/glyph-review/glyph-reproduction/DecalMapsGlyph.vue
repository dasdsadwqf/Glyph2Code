<script setup lang="ts">
import { computed } from 'vue';
import { earthquakeStyle, pressureStyle, reactorColor, type DecalMapsData } from './decalMaps';

const props=defineProps<{ data:DecalMapsData }>();
const viewport=computed(()=>'0 0 '+props.data.reference.slice(2).join(' '));
const transform=computed(()=>{
  const d=props.data;
  return `translate(${d.center.join(' ')}) rotate(${d.rotation}) scale(${d.radius.join(' ')})`;
});
const pressure=computed(()=>pressureStyle(props.data.level,props.data.lightness));
const earthquake=computed(()=>earthquakeStyle(props.data.level));
</script>

<template>
  <svg :viewBox="viewport" role="img" aria-label="Decal-Maps glyph">
    <g :transform="transform">
      <template v-if="data.mode==='pressure'">
        <circle r=".975" :fill="pressure.fill" :stroke="pressure.stroke" :stroke-width="data.level===0 ? .045 : .087"
          data-decal-base="" />
        <circle v-for="r in pressure.rings" :key="r" data-decal-ring="" :r="r" fill="none"
          :stroke="pressure.stroke" stroke-width=".052" />
        <circle v-if="pressure.dot" r=".095" :fill="pressure.stroke" />
      </template>
      <template v-else-if="data.mode==='earthquake'">
        <circle r=".95" :fill="earthquake.fill" :stroke="earthquake.stroke" stroke-width=".078" data-decal-base="" />
        <circle v-for="r in [.30,.62]" :key="r" data-decal-ring="" :r="r" fill="none"
          :stroke="earthquake.stroke" stroke-width=".065" />
      </template>
      <template v-else>
        <circle r=".95" :fill="reactorColor(data.level)" stroke="#141815" stroke-width=".11" data-decal-base="" />
        <polygon points="0.04,-0.59 -0.43,0.07 -0.11,0.02 -0.19,0.60 0.44,-0.16 0.12,-0.13 0.35,-0.64"
          fill="white" />
      </template>
    </g>
  </svg>
</template>
