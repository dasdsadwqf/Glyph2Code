<script setup lang="ts">
import { computed } from 'vue';
import { roundedPolygon } from '../_shared/biofabric-motif';

type Point = [number, number];
type Edge = [number, number];
const { data } = defineProps<{
  data: {
    anchors: [number, number];
    edges: Edge[];
    layout: 'alternating' | 'mirrored';
  };
}>();

const rowScale = 4.78;
const fill = '#fa4143';
const bands = [
  { from: [6.18, .44], to: [.72, 5.02], edge: [.99, .50] },
  { from: [9.68, .47], to: [.71, 8.66], edge: [.92, .62] },
  { from: [13.70, .41], to: [.45, 12.66], edge: [.87, .69] },
] as const;

const toPath = (point: (x: number, y: number) => Point, inset: boolean) => {
  const points: Point[] = inset
    ? [point(1.255, .8), point(15.9, .8), point(1.255, 14.7)]
    : [point(0, 0), point(17.99, 0), point(0, 17.28)];
  return roundedPolygon(points, inset ? 1.19 : 1.62);
};

function panel(height: number, x: number, y: number, reverseX: boolean, reverseY: boolean) {
  const ratio = height / 16.594;
  const width = 16.3 * ratio;
  // Hatching is a fixed texture. Its strokes are not adjacency columns.
  const point = (u: number, v: number): Point => [
    x + (reverseX ? width - u*ratio : u*ratio),
    y + (reverseY ? height - v*ratio : v*ratio),
  ];
  return {
    right: x + width,
    shell: toPath(point, false),
    inner: toPath(point, true),
    bands: bands.map(({ from, to, edge: [dx,dy] }) =>
      [from, to].flatMap(([u,v], i) => i === 0
        ? [point(u-dx/2,v-dy/2), point(u+dx/2,v+dy/2)]
        : [point(u+dx/2,v+dy/2), point(u-dx/2,v-dy/2)]),
    ),
  };
}

const drawing = computed(() => {
  const [upper, lower] = data.anchors;
  const spanRows = data.edges.map(([first, second], index) => {
    const anchor = index % 2 === 0 ? upper : lower;
    return first === anchor ? second : second === anchor ? first : NaN;
  });
  const firstSpan = Math.min(...spanRows);
  const lastSpan = Math.max(...spanRows);
  const upperSpans = new Set(spanRows.filter((_, index) => index % 2 === 0));
  const lowerSpans = new Set(spanRows.filter((_, index) => index % 2 === 1));
  const valid = Number.isInteger(upper) && Number.isInteger(lower) && lower-upper <= 6
    && data.edges.length >= 2 && data.edges.length % 2 === 0
    && spanRows.every(row => Number.isInteger(row) && row > upper && row < lower)
    && upperSpans.size === data.edges.length/2 && [...upperSpans].every(row => lowerSpans.has(row));
  if (!valid) return null;
  const mirrored = data.layout === 'mirrored';
  const bottomStart = (firstSpan-upper)*rowScale - .20;
  const top = panel((lastSpan-upper)*rowScale + 2.254, 0, 0, false, false);
  const bottom = panel((lower-firstSpan)*rowScale + 2.254, mirrored ? 2.52 : 2.153,
    bottomStart, !mirrored, true);
  const scale = ((lastSpan-upper)*rowScale + 2.254)/16.594;
  const seam: Point[] = [[1.44,14.47],[11.08,5.57],[11.60,6.14],[1.97,15.04]];
  const crossing = seam.map(([x,y]) => [x*scale, y*scale].join(',')).join(' ');
  return { top, bottom, crossing, frameWidth: Math.max(26, top.right+2, bottom.right+2) };
});
</script>

<template>
  <svg v-if="drawing" :viewBox="`-1 -1 ${drawing.frameWidth} 36`" role="img" aria-label="BioFabric alternating link hatching">
    <g v-for="(layer,index) in [drawing.top, drawing.bottom]" :key="index" :data-hatch-panel="index">
      <path :d="layer.shell" :fill="fill" />
      <path :d="layer.inner" fill="white" />
      <polygon v-for="(stripe,i) in layer.bands" :key="i" data-hatch-band
        :points="stripe.map(point => point.join(',')).join(' ')" :fill="fill" />
      <g v-if="index===1 && data.layout==='mirrored'" :fill="fill">
        <polygon data-hatch-intersection :points="drawing.top.bands[2]!.map(point => point.join(',')).join(' ')" />
        <polygon data-hatch-intersection :points="drawing.crossing" />
      </g>
    </g>
  </svg>
</template>
