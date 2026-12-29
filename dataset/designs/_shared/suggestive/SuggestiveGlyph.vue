<script setup lang="ts">
import { computed } from 'vue';
import {
  diagramLinks, neighborColor, neighborSector, polarProjection, radialColor, roleColor, vertexColor,
  type SuggestiveGlyphData,
} from './suggestive';

const props = defineProps<{ data: SuggestiveGlyphData }>();
const axes = computed(() => props.data.mode==='radial' ? polarProjection(props.data.axes, props.data.radius) : []);
const links = computed(() => props.data.mode==='structure' ? diagramLinks(props.data.nodes, props.data.links) : []);
</script>

<template>
  <svg :viewBox="`0 0 ${data.reference[2]/data.pdfScale} ${data.reference[3]/data.pdfScale}`" role="img" aria-label="Structure recommendation glyph">
    <g v-if="data.mode==='neighbors'" :transform="`translate(${data.center.join(' ')})`">
      <circle :r="data.radius" fill="#e7e7e6" />
      <path v-if="data.unexplored>0 && data.unexplored<1" :d="neighborSector(data.radius,data.unexplored)"
        fill="#5166a6" data-neighbor-sector />
      <circle v-else-if="data.unexplored>=1" :r="data.radius" fill="#5166a6" data-neighbor-sector />
      <circle :r="data.innerRadius" :fill="neighborColor[data.status]" data-neighbor-status />
    </g>
    <template v-else-if="data.mode==='structure'">
      <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.radius" fill="white"
        :stroke="roleColor[data.role]" :stroke-width="data.ringWidth" data-structure-role />
      <line v-for="(edge, i) in links" :key="i" :x1="edge.from.x" :y1="edge.from.y"
        :x2="edge.to.x" :y2="edge.to.y" stroke="#231f20" :stroke-width="data.linkWidth" data-structure-link />
      <circle v-for="(node, i) in data.nodes" :key="i" :cx="node.x" :cy="node.y" :r="node.radius"
        :fill="vertexColor(node.size)" stroke="#a7a9ac" :stroke-width="node.outline" :data-structure-vertex="i" />
    </template>
    <template v-else>
      <g :transform="`translate(${data.center.join(' ')})`">
        <template v-if="data.type==='area'">
          <polygon :points="axes.map(axis => axis.tip.join(',')).join(' ')" fill="#fbb040" data-polar-area />
          <circle :r="data.radius*.4287" :fill="radialColor(data.combinedSize)" data-polar-tone />
        </template>
        <template v-else>
          <path v-for="axis in axes.filter(axis => axis.extent>0)" :key="axis.label" :d="axis.segment"
            :fill="radialColor(data.combinedSize)" :data-polar-sector="axis.label" data-polar-tone />
        </template>
        <line v-for="axis in axes" :key="axis.label" x1="0" y1="0" :x2="axis.guide[0]" :y2="axis.guide[1]"
          stroke="#231f20" stroke-width=".49" stroke-dasharray="1.9 2" />
      </g>
      <text v-for="axis in axes" :key="axis.label" :x="axis.caption[0]" :y="axis.caption[1]+1.9"
        text-anchor="middle" fill="#231f20" font-family="serif" font-size="6">{{ axis.label }}</text>
    </template>
  </svg>
</template>
