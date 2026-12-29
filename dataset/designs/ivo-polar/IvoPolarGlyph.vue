<script setup lang="ts">
import { computed } from 'vue';
import { ivoNativeLinePath, ivoNativeViewBox, ivoNativeWedgeRuns, ivoUnknownSectors, ivoWedges,
  type IvoNativeEdge, type IvoNativeProjection, type IvoNativeRefinement, type IvoObservedContext } from './ivo-polar';
import { annularPath } from '../_shared/smartadp';
import IvoContextGlyph from './IvoContextGlyph.vue';

const props = defineProps<{ values: readonly (number|null)[]; radius: number;
  nativeProjection?: IvoNativeProjection; nativeContext?: IvoObservedContext;
  nativeStack?: readonly IvoObservedContext[]; nativeEdges?: readonly IvoNativeEdge[];
  nativeRefinement?: IvoNativeRefinement }>();
const wedges = computed(() => ivoWedges(props.values,props.nativeProjection?.barScale ?? props.radius));
const unknown = computed(() => ivoUnknownSectors(props.values));
const outlineRadius = computed(() => props.nativeProjection?.outlineRadius ?? props.radius);
const center = computed<[number,number]>(() => {
  const point = props.nativeProjection?.center;
  return point ? [point[0]+.5,point[1]+.5] : [0,0];
});
const viewBox = computed(() => props.nativeProjection ? ivoNativeViewBox(props.nativeProjection).join(' ') : '-57 -57 114 114');
const hasContext = computed(() => Boolean(props.nativeStack?.length || props.nativeContext));
const edgePath = computed(() => !hasContext.value && props.nativeProjection && props.nativeEdges
  ? ivoNativeLinePath(props.nativeEdges, props.nativeProjection) : '');
const nativePaths = computed(() => {
  if (!props.nativeProjection) return [];
  const paths = new Map<number,string>();
  for (const {y,x0,x1,channel} of ivoNativeWedgeRuns(props.values,props.nativeProjection)) {
    const width = x1-x0;
    paths.set(channel,`${paths.get(channel) ?? ''}M${x0} ${y}h${width}v1h${-width}Z`);
  }
  return wedges.value.flatMap(wedge => {
    const d = paths.get(wedge.index);
    return d ? [{ ...wedge,d }] : [];
  });
});
</script>

<template>
  <IvoContextGlyph v-if="nativeProjection && hasContext" :values="values"
    :projection="nativeProjection" :context="nativeContext" :stack="nativeStack" :native-edges="nativeEdges"
    :native-refinement="nativeRefinement" />
  <svg v-else :viewBox="viewBox" role="img"
    :aria-label="unknown.length ? `GPUVis Polar bar chart glyph, ${unknown.length} unknown sectors` : 'GPUVis polar bar glyph'"
    :data-ivo-native-projection="nativeProjection ? '' : undefined" data-ivo-polar>
    <path v-if="edgePath" :d="edgePath" fill="#000" shape-rendering="crispEdges" data-layer-role="observed-edges" />
    <circle :r="outlineRadius" :cx="nativeProjection ? center[0] : undefined" :cy="nativeProjection ? center[1] : undefined"
      fill="#eaeaea" stroke="#000" stroke-width="1" />
    <template v-if="nativeProjection">
      <path v-for="wedge in nativePaths" :key="wedge.index" :d="wedge.d" :fill="wedge.fill"
        shape-rendering="crispEdges" :data-channel="wedge.index" :data-radius="wedge.radius" />
    </template>
    <template v-else>
      <path v-for="wedge in wedges" :key="wedge.index"
        :d="annularPath(0,0,wedge.radius,0,wedge.start,wedge.end)"
        :fill="wedge.fill" :data-channel="wedge.index" :data-radius="wedge.radius" />
    </template>
    <path v-for="sector in unknown" :key="sector.index"
      :d="annularPath(center[0],center[1],outlineRadius*.95,outlineRadius*.83,sector.start+3,sector.end-3)"
      fill="none" stroke="#59646a" stroke-width="1" stroke-dasharray="3 2"
      :data-unknown-channel="sector.index" />
  </svg>
</template>
