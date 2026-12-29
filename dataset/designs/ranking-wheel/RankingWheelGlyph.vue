<script setup lang="ts">
import { computed, useId } from 'vue';
import { occurrenceNodeRadius, occurrenceSector, rankingSegments, rankingWheelFromOrders, type RankingOrders, type RankingWheel } from './ranking-wheel';

const props = defineProps<{ data: RankingWheel | RankingOrders }>();
const data = computed<RankingWheel>(() => 'rankings' in props.data ? rankingWheelFromOrders(props.data) : props.data);
const layout = computed(() => rankingSegments(data.value));
const id = useId();
</script>

<template>
  <svg class="ranking-wheel" :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="Circular rank comparison">
    <rect width="100%" height="100%" fill="white" />
    <defs v-if="data.directed">
      <marker :id="`${id}-arrow`" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="4" markerHeight="4" orient="auto">
        <path d="M 0 0 L 8 4 L 0 8 L 2 4 Z" fill="#20212a" />
      </marker>
    </defs>
    <g class="ranking-baseline" stroke="#20212a" :stroke-width="data.directed ? 1.3 : .72">
      <line v-for="({ start, end, strength }, i) in layout.baselineEdges" :key="i"
        :x1="start[0]" :y1="start[1]" :x2="end[0]" :y2="end[1]" :stroke-opacity="strength"
        :marker-end="data.directed ? `url(#${id}-arrow)` : undefined" />
    </g>
    <g class="ranking-comparison" :stroke="data.sourceEvidence ? '#d45d62' : '#e17676'"
      :stroke-width="data.directed ? 1.4 : .85">
      <line v-for="({ start, end, strength }, i) in layout.edges" :key="i"
        :x1="start[0]" :y1="start[1]" :x2="end[0]" :y2="end[1]" :stroke-opacity="strength"
        :marker-end="data.directed ? `url(#${id}-arrow)` : undefined" />
    </g>
    <g v-for="(layer, layerIndex) in layout.comparisonLayers" :key="layerIndex"
      :data-rank-order="layerIndex+1" :stroke="layer.color" stroke-width="1.4">
      <line v-for="({ start, end, strength }, i) in layer.lines" :key="i"
        :x1="start[0]" :y1="start[1]" :x2="end[0]" :y2="end[1]" :stroke-opacity="strength"
        :marker-end="`url(#${id}-arrow)`" />
    </g>
    <ellipse v-if="!data.directed" :cx="data.center[0]" :cy="data.center[1]" :rx="data.radii[0]" :ry="data.radii[1]"
      fill="none" :stroke="data.nodeInk ? '#aaa9ae' : '#1c1f20'" stroke-width=".7" />
    <g v-if="data.nodeOccurrence" class="ranking-occurrences">
      <g v-for="([x,y], i) in layout.nodes" :key="i">
        <circle :cx="x" :cy="y" :r="occurrenceNodeRadius"
          :fill="!data.nodePositionAgreement && (i === 0 || i === data.nodeCount-1) ? '#bac0db' : 'white'"
          stroke="#9695a0" stroke-width="1" />
        <path v-if="data.nodeOccurrence[i]" :d="occurrenceSector(x,y,7,data.nodeOccurrence[i])" fill="#7c7be6" />
      </g>
    </g>
    <g v-else-if="data.nodeInk" class="ranking-nodes">
      <circle v-for="([x,y], i) in layout.nodes" :key="i" :cx="x" :cy="y" r="1.55"
        fill="#6657af" :fill-opacity="Math.max(0, Math.min(1, data.nodeInk[i] ?? 0))"
        stroke="#92929c" stroke-width=".55" />
    </g>
    <g v-else class="ranking-nodes" fill="#4740a1">
      <circle v-for="([x,y], i) in layout.nodes" :key="i" :cx="x" :cy="y" r="1.45" />
    </g>
    <g v-if="data.nodeOccurrence && layout.positionOverlays.length" class="ranking-position-overlays"
      fill="#bac0db" stroke="#9695a0" stroke-width=".9">
      <circle v-for="mark in layout.positionOverlays" :key="mark.node" :data-node="mark.node"
        :cx="mark.x" :cy="mark.y" :r="mark.radius" />
    </g>
  </svg>
</template>
