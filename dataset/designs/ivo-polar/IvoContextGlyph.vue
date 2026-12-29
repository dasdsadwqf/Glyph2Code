<script setup lang="ts">
import { computed } from 'vue';
import { ivoNativeLinePath, ivoNativeViewBox, ivoNativeWedgeRuns, ivoUnknownSectors,
  type IvoNativeEdge, type IvoNativeProjection, type IvoNativeRefinement, type IvoObservedContext } from './ivo-polar';

const props = defineProps<{
  values: readonly (number | null)[];
  projection: IvoNativeProjection;
  context?: IvoObservedContext;
  stack?: readonly IvoObservedContext[];
  nativeEdges?: readonly IvoNativeEdge[];
  nativeRefinement?: IvoNativeRefinement;
}>();

const viewBox = computed(() => ivoNativeViewBox(props.projection));
const unknown = computed(() => ivoUnknownSectors(props.values));
const matte = 'rgb(229 229 229)';
const edgePath = computed(() => ivoNativeLinePath(props.nativeEdges ?? [], props.projection,
  props.nativeRefinement?.maskedEdges ?? []));
const contextNodes = computed(() => props.stack ?? (props.context ? [props.context] : []));

function paintWedges(values: readonly (number | null)[], projection: IvoNativeProjection) {
  const paths = new Map<number, { fill: string; d: string }>();
  for (const run of ivoNativeWedgeRuns(values, projection)) {
    const width = run.x1 - run.x0;
    const path = paths.get(run.channel) ?? { fill: run.fill, d: '' };
    path.d += `M${run.x0} ${run.y}h${width}v1h-${width}Z`;
    paths.set(run.channel, path);
  }
  return [...paths.entries()];
}

function samplePath(projection: IvoNativeProjection, contains: (x: number, y: number) => boolean, padding = 1) {
  const [left, top, width, height] = ivoNativeViewBox(projection);
  const [cx, cy] = projection.center;
  const radius = projection.outlineRadius + padding;
  const x0 = Math.max(left, Math.ceil(cx - radius)), x1 = Math.min(left + width, Math.ceil(cx + radius));
  const y0 = Math.max(top, Math.ceil(cy - radius)), y1 = Math.min(top + height, Math.ceil(cy + radius));
  let path = '';
  for (let y = y0; y < y1; y++) {
    let from = x0;
    while (from < x1) {
      if (!contains(from - cx, y - cy)) {
        from++;
        continue;
      }
      let to = from + 1;
      while (to < x1 && contains(to - cx, y - cy)) to++;
      const span = to - from;
      path += `M${from} ${y}h${span}v1h-${span}Z`;
      from = to;
    }
  }
  return path;
}

function outline(projection: IvoNativeProjection) {
  const radius = projection.outlineRadius;
  const profile = props.nativeRefinement?.rimProfile;
  const [dx, dy, offset, halfWidth] = profile ?? [0, 0, 0, .5];
  return {
    disc: samplePath(projection, (x, y) => Math.hypot(x, y) < radius),
    rim: samplePath(projection, (x, y) => Math.abs(Math.hypot(x-dx,y-dy)-radius-offset) <= halfWidth, profile ? 2 : 1),
  };
}

const cells = computed(() => [
  ...contextNodes.value.map(node => ({key: node.center.join('/'), role: 'observed-context',
    values: node.values, projection: {...props.projection, center: node.center, outlineRadius: node.outlineRadius}})),
  { key: 'primary', role: 'primary', values: props.values, projection: props.projection },
].map(node => ({ ...node, ...outline(node.projection), wedges: paintWedges(node.values, node.projection) })));

const unknownMarkers = computed(() => unknown.value.map(sector => {
  // Presentation only. Null data never generates an ink wedge.
  const radius = props.projection.outlineRadius * .93;
  const d = samplePath(props.projection, (x, y) => {
    const degrees = (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
    const arcLength = (degrees - sector.start - 3) * Math.PI / 180 * radius;
    return degrees >= sector.start + 3 && degrees < sector.end - 3
      && Math.abs(Math.hypot(x, y) - radius) <= .5 && arcLength % 5 < 3;
  });
  return { index: sector.index, d };
}));
</script>

<template>
  <svg :viewBox="viewBox.join(' ')" data-ivo-context
    :width="viewBox[2]" :height="viewBox[3]" role="img"
    :aria-label="`GPUVis Local hierarchy reproduction, primary node ${unknown.length} unknown sectors`">
    <rect :x="viewBox[0]" :y="viewBox[1]" :width="viewBox[2]" :height="viewBox[3]" fill="#fff" />
    <path v-if="edgePath" :d="edgePath" fill="#000" shape-rendering="crispEdges" data-layer-role="observed-edges" />
    <g v-for="node in cells" :key="node.key" :data-layer-role="node.role">
      <path :d="node.disc" :fill="matte" fill-opacity=".8" shape-rendering="crispEdges" />
      <path v-if="!nativeRefinement?.rimOverBars" :d="node.rim" fill="#000" shape-rendering="crispEdges" />
      <path v-for="[channel, path] in node.wedges" :key="channel" :d="path.d" :fill="path.fill"
        shape-rendering="crispEdges" :data-channel="channel" />
      <path v-if="nativeRefinement?.rimOverBars" :d="node.rim" fill="#000"
        shape-rendering="crispEdges" data-native-rim />
      <template v-if="node.role === 'primary'">
        <path v-for="sector in unknownMarkers" :key="sector.index" :d="sector.d"
          fill="#59646a" shape-rendering="crispEdges" :data-unknown-channel="sector.index" />
      </template>
    </g>
  </svg>
</template>
