<script setup lang="ts">
import { computed } from 'vue';
import { cellLayers, communityColor, connectorColor, selectionColor, type NetSetData } from './netset';

const props = defineProps<{ data: NetSetData }>();
const cell = computed(() => props.data.mode==='cell' ? cellLayers(props.data) : undefined);
const viewBox = computed(() => {
  const { data } = props;
  if (data.mode==='cell') return `0 0 ${data.frame.join(' ')}`;
  const outer = data.radius+(data.selected ? data.ringWidth : 0)+4;
  const [x,y]=data.center;
  const left=Math.min(0,x-outer);
  const top=Math.min(0,y-outer);
  return `${left} ${top} ${Math.max(data.frame[0],x+outer)-left} ${Math.max(data.frame[1],y+outer)-top}`;
});
</script>

<template>
  <svg :viewBox="viewBox" role="img" aria-label="NetSet set glyph">
    <template v-if="data.mode==='node'">
      <circle v-if="data.selected" :cx="data.center[0]" :cy="data.center[1]"
        :r="Math.max(0,data.radius)+Math.max(0,data.ringWidth)" :fill="selectionColor" data-channel="netset-selection" />
      <circle :cx="data.center[0]" :cy="data.center[1]" :r="Math.max(0,data.radius)"
        :fill="communityColor(data.community)" data-channel="netset-disc" />
    </template>
    <template v-else-if="cell">
      <rect v-if="cell.background" :width="data.frame[0]" :height="data.frame[1]"
        :fill="cell.background" data-channel="netset-row" />
      <ellipse v-if="!cell.discAboveLink" :cx="data.center[0]" :cy="data.center[1]"
        :rx="data.radii[0]" :ry="data.radii[1]" :fill="cell.disc" data-channel="netset-disc" />
      <rect v-if="cell.link[1]>cell.link[0]" :x="cell.link[0]" :y="data.center[1]-data.linkWidth/2"
        :width="cell.link[1]-cell.link[0]" :height="data.linkWidth" :fill="connectorColor" />
      <ellipse v-if="cell.discAboveLink" :cx="data.center[0]" :cy="data.center[1]"
        :rx="data.radii[0]" :ry="data.radii[1]" :fill="cell.disc" data-channel="netset-disc" />
    </template>
  </svg>
</template>
