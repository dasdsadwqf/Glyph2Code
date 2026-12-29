<script setup lang="ts">
import {computed,useId} from 'vue';
import {affectiveHistoryGeometry,type AffectiveHistoryData} from './affective-history';
const props=defineProps<{data:AffectiveHistoryData}>();const id='affect-'+useId().replace(/[^a-zA-Z0-9_-]/g,'');
const model=computed(()=>{try{return affectiveHistoryGeometry(props.data);}catch{return undefined;}});
</script>
<template>
 <svg :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="Affective state history glyph">
  <rect :width="data.frame[0]" :height="data.frame[1]" fill="white" />
  <template v-if="model">
   <path v-for="c in model.channels" :key="c.name" :d="c.band" :fill="c.rimColor??c.color" />
   <path v-for="(cell,i) in model.cells" :key="i" :d="cell.path" :fill="cell.active?cell.fill:(data.channels[cell.channel].inactiveColor??cell.fill)" :fill-opacity="cell.active||data.channels[cell.channel].inactiveColor?1:data.inactiveOpacity" :data-affect-channel="cell.channel" :data-affect-time="cell.time" :data-affect-level="cell.level" />
   <g fill="none" stroke="white" stroke-opacity=".55" :stroke-width="data.gridWidth">
    <circle v-for="(r,i) in model.rings" :key="i" :cx="data.center[0]" :cy="data.center[1]" :r="r" />
    <line v-for="(s,i) in model.spokes" :key="i" :x1="s.a.x" :y1="s.a.y" :x2="s.b.x" :y2="s.b.y" />
   </g>
   <defs><path v-for="(c,i) in model.channels" :id="`${id}-${i}`" :key="i" :d="c.labelPath" /></defs>
   <text v-for="(c,i) in model.channels" :key="i" :font-size="data.labelFontSize" font-family="Arial,sans-serif" fill="#222222" fill-opacity=".65" text-anchor="middle"><textPath :href="`#${id}-${i}`" :textLength="c.labelWidth" lengthAdjust="spacingAndGlyphs" startOffset="50%">{{ c.label }}</textPath></text>
  </template>
  <text v-else x="5" y="18" font-size="12" fill="#a22">Level must be 1–9. All three history lengths must agree</text>
 </svg>
</template>
