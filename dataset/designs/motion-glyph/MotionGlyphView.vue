<script setup lang="ts">
import { computed } from 'vue';
import { motionGlyphEncoding, type MotionGlyph } from './motion-glyph';

const props = defineProps<{ data:MotionGlyph }>();
const geometry = computed(() => motionGlyphEncoding(props.data));
const points = computed(() => geometry.value.arrow.map(p=>p.join(',')).join(' '));
</script>

<template>
  <svg :viewBox="'0 0 '+data.frame.join(' ')" role="img" aria-label="MotionGlyphs motion relationships"
    :data-motion-network="geometry.internalNetworkKnown ? undefined : 'unknown'"
    class="motion-glyph">
    <polygon data-motion-arrow :points="points" :fill="data.appearance==='snapshot' ? '#141719' : '#41484a'" />
    <circle :cx="data.center[0]" :cy="data.center[1]" :r="geometry.radius"
      :fill="data.appearance==='offscreen' ? '#d1e8f5' : '#fff'" />
    <path v-for="(sector,i) in geometry.sectors" :key="i" :d="sector.path" :fill="sector.fill" />
    <circle :cx="data.center[0]" :cy="data.center[1]" :r="geometry.radius" fill="none"
      stroke="#758087" :stroke-width="geometry.radius*.043"
      :stroke-dasharray="data.appearance==='offscreen' ? geometry.radius*.10+' '+geometry.radius*.08 : undefined" />
    <circle v-if="data.appearance!=='offscreen'" data-motion-core :cx="data.center[0]" :cy="data.center[1]" :r="geometry.coreRadius"
      :fill="geometry.coreColor" stroke="#5b7b8a"
      :stroke-width="geometry.radius*(data.appearance==='snapshot' ? .026 : .043)" />
    <line v-for="(edge,i) in geometry.edges" :key="i" :x1="edge.start[0]" :x2="edge.end[0]"
      :y1="edge.start[1]" :y2="edge.end[1]" :stroke="edge.color"
      :stroke-width="geometry.radius*(data.appearance==='snapshot' ? .052 : .040)" stroke-linecap="round" />
    <circle v-for="(node,i) in geometry.nodes" v-show="!node.muted && (data.nodeRadius ?? .036) > 0" :key="i"
      :cx="node.position[0]" :cy="node.position[1]" :r="geometry.radius*(data.nodeRadius ?? .036)"
      :fill="node.fill" stroke="#455b64" :stroke-width="geometry.radius*.013" />
    <circle v-if="data.appearance==='offscreen'" data-motion-core :cx="data.center[0]" :cy="data.center[1]"
      :r="geometry.coreRadius" :fill="geometry.coreColor" stroke="#767d80" :stroke-width="geometry.radius*.043" />
    <MotionGlyphView v-for="(child,i) in geometry.nested" :key="i" :data="child" />
  </svg>
</template>

<style scoped>
.motion-glyph { display:block; width:100%; max-height:100%; }
</style>
