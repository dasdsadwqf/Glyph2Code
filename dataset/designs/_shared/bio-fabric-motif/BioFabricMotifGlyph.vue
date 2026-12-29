<script setup lang="ts">
import { computed, useId } from 'vue';
import { connectionTriangle, edgeEndpoints, extent, fanSector, nodeLinkSilhouette, pixelColor,
  roundedPolygon, slopeBand, stairTriangle, type BioFabricMotif } from '../biofabric-motif';

const { data } = defineProps<{ data: BioFabricMotif }>();
const hatchId = useId();
const motifSize = computed(() => {
  if (data.mode==='clique') return extent(data.scale, [data.square ? data.nodes : data.edgeCount, data.nodes]);
  if (data.mode==='path') return extent([data.columnWidth, data.rowHeight], [data.nodes-1, data.nodes-1]);
  if (data.mode==='diagram') return extent(data.scale, [data.nodes, data.nodes]);
  return [0,0];
});
const layers = computed(() => {
  const foreground = 'edges' in data && data.edges ? [data.edges] : [];
  if (data.mode==='staircase' && data.overlay) foreground.push(data.overlay);
  return foreground.map(layer => ({ ...layer, lines: layer.columns.map(column => edgeEndpoints(column, layer.rows)) }));
});
const points = (polygon: [number,number][]) => polygon.map(p => p.join(',')).join(' ');
const blocks = computed(() => data.mode==='staircase' ? data.blocks.map(block => {
  const size = extent(block.scale,[block.treads,block.rise]);
  const path = block.orientation==='plateau' ? '' :
    roundedPolygon(stairTriangle(block.origin,size[0],size[1],block.orientation),block.corner);
  return { ...block, size, path };
}) : []);
const hatched = computed(() => {
  if (data.mode!=='hatched') return [];
  const spans = data.spans;
  return data.panels.map(panel => {
    const [x,y] = panel.origin;
    const width = panel.scale[0]*spans;
    const height = panel.scale[1]*spans;
    const size = Math.hypot(width,height)+Math.max(width,height);
    const lines = panel.stripes.map(stripe => {
      const c = Math.cos(stripe.angle), s = Math.sin(stripe.angle);
      const stripeX = x-stripe.offset*s, stripeY = y+stripe.offset*c;
      return { x1: stripeX-size*c, x2: stripeX+size*c, y1: stripeY-size*s, y2: stripeY+size*s, width: stripe.width };
    });
    return { points: points(connectionTriangle(panel.origin,width,height,panel.corner)), lines };
  });
});
const diagram = computed(() => {
  if (data.mode!=='diagram') return '';
  if (data.fan) return fanSector(data.fan.radius*data.nodes,data.fan.start,data.fan.angle);
  if (data.type==='fan') return '';
  return nodeLinkSilhouette(data.type,motifSize.value[0],motifSize.value[1]);
});
</script>

<template>
  <svg class="biofabric-motif-glyph" :viewBox="`0 0 ${data.frame.join(' ')}`"
    role="img" aria-label="BioFabric network motif">
    <rect v-if="data.mode==='clique'" data-biofabric-motif
      :x="data.origin[0]" :y="data.origin[1]" :width="motifSize[0]" :height="motifSize[1]"
      :rx="data.corner" :fill="data.color" />
    <template v-if="data.mode==='path'">
      <template v-if="data.closing?.style==='enclosed'">
        <rect data-biofabric-motif :x="data.origin[0]" :y="data.origin[1]"
          :width="motifSize[0]" :height="motifSize[1]" :rx="data.closing.corner" :fill="data.color" />
        <g :transform="`translate(${data.origin[0]+data.closing.inset} ${data.origin[1]+data.closing.inset})`"
          fill="white">
          <polygon :points="`0,${data.closing.gap} 0,${motifSize[1]-data.closing.inset*2}
            ${motifSize[0]-data.closing.inset*2},${motifSize[1]-data.closing.inset*2}`" />
          <polygon :points="`0,0 ${motifSize[0]-data.closing.inset*2},0
            ${motifSize[0]-data.closing.inset*2},${motifSize[1]-data.closing.inset*2-data.closing.gap}`" />
        </g>
      </template>
      <template v-else>
        <rect v-if="data.closing" :x="data.closing.x" :y="data.origin[1]" :width="data.closing.width"
          :height="motifSize[1]" :rx="data.closing.corner" :fill="data.color" />
        <polygon data-biofabric-motif :points="points(slopeBand(data.origin, motifSize[0], motifSize[1], data.thickness))"
          :fill="data.color" />
      </template>
    </template>
    <template v-if="data.mode==='connector'">
      <rect v-for="y in data.anchors" :key="y" :x="data.originX" :y="y-data.anchorHeight/2"
        :width="data.width" :height="data.anchorHeight" :fill="data.color" :rx="data.anchorHeight/6" />
      <g v-for="(span,index) in data.spanNodes" :key="index" :fill="data.color">
        <line :x1="span.x" :x2="span.x" :y1="data.anchors[0]" :y2="data.anchors[1]"
          :stroke="data.color" :stroke-width="data.lineWidth" />
        <rect data-biofabric-span :x="span.x-data.endpointSize/2"
          :y="data.anchors[0]+span.fraction*(data.anchors[1]-data.anchors[0])-data.endpointSize/2"
          :width="data.endpointSize" :height="data.endpointSize" :rx="data.endpointSize*.13" />
      </g>
    </template>
    <template v-if="data.mode==='pixels'">
      <rect :x="data.background.origin[0]" :y="data.background.origin[1]"
        :width="data.background.size[0]" :height="data.background.size[1]"
        :rx="data.background.radius" :fill="data.background.color" />
      <g v-for="(row,r) in data.values" :key="r">
        <rect v-for="(value,c) in row" :key="c" data-biofabric-pixel
          :x="data.layout.x+c*data.layout.step" :y="data.layout.rows[r].y"
          :width="data.layout.width" :height="data.layout.rows[r].height"
          :fill="pixelColor(data.palette,value)" />
      </g>
    </template>
    <g v-if="data.mode==='staircase'" :fill="data.color">
      <template v-for="(block,index) in blocks" :key="index">
        <path v-if="block.path" data-biofabric-staircase :d="block.path" />
        <rect v-else data-biofabric-staircase :x="block.origin[0]" :y="block.origin[1]"
          :width="block.size[0]" :height="block.size[1]" :rx="block.corner" />
      </template>
    </g>
    <template v-if="data.mode==='hatched'">
      <defs>
        <clipPath v-for="(panel,index) in hatched" :key="index" :id="`${hatchId}-${index}`">
          <polygon :points="panel.points" />
        </clipPath>
      </defs>
      <g v-for="(panel,index) in hatched" :key="index" :stroke="data.color">
        <polygon data-biofabric-hatch :points="panel.points" fill="none"
          :stroke-width="data.strokeWidth" stroke-linejoin="round" />
        <g :clip-path="`url(#${hatchId}-${index})`">
          <line v-for="(line,j) in panel.lines" :key="j" :x1="line.x1" :x2="line.x2"
            :y1="line.y1" :y2="line.y2" :stroke-width="line.width" />
        </g>
      </g>
    </template>
    <path v-if="data.mode==='diagram'" data-biofabric-diagram :d="diagram"
      :transform="`translate(${data.origin.join(' ')})`"
      :fill="data.color" :stroke="data.stroke" :stroke-width="data.strokeWidth" />
    <g v-for="(layer,j) in layers" :key="j" :fill="layer.color">
      <g v-for="([a,b],i) in layer.lines" :key="i">
        <line data-biofabric-edge :x1="a[0]" :x2="b[0]" :y1="a[1]" :y2="b[1]"
          :stroke="layer.color" :stroke-width="layer.lineWidth" />
        <rect v-for="(mark,endpoint) in [a,b]" :key="endpoint"
          :x="mark[0]-layer.endpointSize/2" :y="mark[1]-layer.endpointSize/2"
          :width="layer.endpointSize" :height="layer.endpointSize" :rx="layer.endpointSize*.13" />
      </g>
    </g>
  </svg>
</template>
