<script setup lang="ts">
import { computed,useId } from 'vue';
import { binBars,binLabel,binOutline,type BinAttributeData } from './binAttribute';
const props=defineProps<{data:BinAttributeData}>();
const marks=computed(()=>binBars(props.data)),label=computed(()=>binLabel(props.data.label));
const id=`bin-${useId().replaceAll(':','')}`;
const border=computed(()=>props.data.colors.length>1?`url(#${id}-border)`:props.data.colors[0]??props.data.stroke);
const selected=computed(()=>props.data.colors.length>1?`url(#${id}-selected)`:props.data.colors[0]??props.data.selection);
const outline = computed(() => binOutline(props.data));
</script>
<template>
 <svg :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="Attribute and bin glyph">
  <defs>
   <linearGradient :id="`${id}-border`" x1="0%" y1="0%" x2="100%" y2="0%">
    <template v-for="(color,i) in data.colors" :key="i"><stop :offset="i/data.colors.length" :stop-color="color" /><stop :offset="(i+1)/data.colors.length" :stop-color="color" /></template>
   </linearGradient>
   <pattern :id="`${id}-selected`" :width="7*data.colors.length" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
    <rect v-for="(color,i) in data.colors" :key="i" :x="7*i" width="7" height="7" :fill="color" />
   </pattern>
  </defs>
  <rect :width="data.frame[0]" :height="data.frame[1]" fill="white" />
  <rect v-for="(bar,i) in marks" :key="i" :x="bar.x" :y="bar.y" :width="bar.width" :height="bar.height"
   :fill="bar.selected?selected:'white'" :stroke="data.stroke" :stroke-width="data.strokeWidth" :data-bin-bar="i" />
  <path :d="`M${data.plot[0]},${data.plot[1]}h${data.plot[2]} M${data.plot[0]},${data.plot[1]+data.plot[3]}h${data.plot[2]}`" fill="none" :stroke="data.stroke" :stroke-width="data.strokeWidth" />
  <g v-if="outline" data-bin-border>
   <path v-for="(segment, index) in outline.segments" :key="index" :d="outline.path" pathLength="1" fill="none"
     :stroke="segment.color" :stroke-width="data.borderWidth" :stroke-dasharray="`${segment.length} 1`"
     :stroke-dashoffset="-segment.start" data-bin-outline-segment />
  </g>
  <rect v-else :x="data.box[0]" :y="data.box[1]" :width="data.box[2]" :height="data.box[3]" :rx="data.radii[0]" :ry="data.radii[1]" fill="none" :stroke="border" :stroke-width="data.borderWidth" data-bin-border />
  <text :x="data.titleX??(data.box[0]+data.box[2]/2)" :y="data.titleY" :font-size="data.titleSize" :font-weight="data.titleWeight"
   text-anchor="middle" fill="black" :font-family="data.fontFamily??'Tahoma,sans-serif'" data-bin-title>{{ data.title }}</text>
  <text :x="data.labelX??(data.box[0]+data.box[2]/2)" :y="data.labelY" :font-size="data.fontSize" text-anchor="middle" fill="black" :font-family="data.fontFamily??'Tahoma,sans-serif'" data-bin-label>{{ label }}</text>
 </svg>
</template>
