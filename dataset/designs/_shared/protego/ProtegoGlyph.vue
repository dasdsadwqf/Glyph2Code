<script setup lang="ts">
import { computed, useId } from 'vue';
import { egoGeometry, type ProtegoData } from './protego';
const props = defineProps<{ data: ProtegoData }>();
const geometry = computed(() => egoGeometry(props.data));
const titleId = useId();
</script>
<template>
  <svg :viewBox="geometry.frame.join(' ')" role="img" aria-label="ProtEGOnist ego network glyph" xmlns="http://www.w3.org/2000/svg">
    <template v-if="data.mode==='aggregate'">
      <circle :cx="data.center[0]" :cy="data.center[1]" :r="geometry.radius" :fill="data.propertyColor" :stroke="data.border" :stroke-width="data.borderWidth" data-ego-aggregate />
      <circle :cx="data.center[0]" :cy="data.center[1]" :r="geometry.radius*data.nestedRatio" fill="none" :stroke="data.border" :stroke-width="data.borderWidth" />
    </template>
    <template v-else>
      <circle v-for="(radius,i) in data.mode==='nodes'?geometry.guides:[]" :key="`guide${i}`" :cx="data.center[0]" :cy="data.center[1]" :r="radius" fill="none" stroke="#666" :stroke-width="data.guideWidth??.6" />
      <path v-for="(band,i) in geometry.bands" :key="`band${i}`" :d="band.path" :fill="band.color" :data-ego-band="i" />
      <line v-for="(edge,i) in data.showEdges?geometry.edges:[]" :key="`edge${i}`" :x1="edge.a.x" :y1="edge.a.y" :x2="edge.b.x" :y2="edge.b.y" stroke="#860028" :stroke-width="geometry.radius*.006" :data-ego-edge="i" />
      <template v-for="node in geometry.nodes" :key="node.index">
        <circle v-if="data.mode==='nodes'" :cx="node.point.x" :cy="node.point.y" :r="node.nodeRadius" :fill="node.color" :data-ego-node="node.index" />
        <path v-else :d="node.path" :fill="node.color" :stroke="node.hovered?'#111':'none'" :stroke-width="geometry.radius*.012" :data-ego-node="node.index" />
      </template>
    </template>
    <circle :cx="data.center[0]" :cy="data.center[1]" :r="geometry.egoRadius" :fill="data.egoColor" data-ego-center />
    <template v-if="data.title">
      <defs><path :id="titleId" :d="geometry.titlePath" /></defs>
      <text text-anchor="middle" :font-family="data.titleFontFamily??'monospace'" :font-size="data.titleFontSize??12" fill="#111"><textPath :href="`#${titleId}`" startOffset="50%">{{ data.title }}</textPath></text>
    </template>
  </svg>
</template>
