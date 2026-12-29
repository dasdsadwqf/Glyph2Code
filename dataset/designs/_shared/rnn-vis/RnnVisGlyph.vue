<script setup lang="ts">
import { computed } from 'vue';
import { barIntervals, memoryCell, radialSector, updateInterval, weightedColumns,
  type RnnChipData, type RnnSequenceData, type RnnWeightedData, type RnnRadialData } from '../rnnvis';

const { data } = defineProps<{ data: RnnChipData | RnnSequenceData | RnnWeightedData | RnnRadialData }>();
const plot = computed(() => 'plot' in data ? ({
  x: data.plot.origin[0], y: data.plot.origin[1], width: data.plot.size[0], height: data.plot.size[1],
}) : { x: 0, y: 0, width: 0, height: 0 });
const zero = computed(() => plot.value.y + plot.value.height / 2);
const bars = computed(() => {
  if (!('clusters' in data)) return [];
  const scale = plot.value.height / (2 * data.maxValue);
  const width = plot.value.width / data.clusters.length;
  const y = plot.value.y;
  const guideHeight = data.guide?.height ?? 0;
  return data.clusters.map((cluster, index) => {
    const x = plot.value.x + index * width;
    const { top, bottom } = barIntervals(cluster, zero.value, scale);
    const cursor = y - guideHeight + (cluster.retention ?? 0) * (guideHeight - (data.guide?.pointerHeight ?? 0));
    return {
      x, width, center: x + width / 2, top, bottom, cursor, flowColor: cluster.flowColor,
      updates: [updateInterval(top, cluster.upperChange, scale, data.updatesColor),
        updateInterval(bottom, cluster.lowerChange, scale, data.updatesColor)],
    };
  });
});
const cells = computed(() => {
  if (!('units' in data)) return [];
  const { units, columns, origin, stride } = data;
  return units.flatMap((value, i) => value===null ? [] : [memoryCell(i, columns, value, origin, stride)]);
});
const weighted = computed(() => 'weighted' in data ? weightedColumns(data) : []);
const sectors = computed(() => {
  if (!('sectors' in data)) return [];
  const { inner, sectors } = data;
  const total = sectors.reduce((sum,s) => sum+Math.max(.0001,s.sweep),0);
  let start = -Math.PI/2;
  return sectors.map(sector => {
    const sweep = Math.max(.0001,sector.sweep)*Math.PI*2/total;
    const aggregate = radialSector(start,sweep,inner,sector.aggregate);
    const end = sector.prior+sector.change;
    const change = radialSector(start,sweep,Math.min(end,sector.prior),Math.max(end,sector.prior));
    const band = radialSector(start,sweep,sector.aggregate,sector.prior);
    start += sweep;
    return { ...sector, aggregate, change, band };
  });
});
</script>

<template>
  <svg class="rnnvis-glyph" :viewBox="`0 0 ${data.frame.join(' ')}`" role="img"
    aria-label="RNNVis hidden state">
    <template v-if="'clusters' in data">
      <rect v-bind="plot" fill="white" :stroke="data.barStyle.stroke"
        :stroke-width="data.barStyle.strokeWidth" :stroke-opacity="data.borderOpacity" />
      <g v-for="bar in bars" :key="bar.x">
        <rect data-rnn-aggregate :x="bar.x" :width="bar.width" :y="bar.top" :height="bar.bottom-bar.top"
          :fill="data.barStyle.fill" :fill-opacity="data.barStyle.fillOpacity"
          :stroke="data.barStyle.stroke" :stroke-opacity="data.barStyle.strokeOpacity"
          :stroke-width="data.barStyle.strokeWidth" />
        <path :d="`M ${bar.x} ${bar.top} h ${bar.width} M ${bar.x} ${bar.bottom} h ${bar.width}`"
          :stroke="data.barStyle.stroke" :stroke-width="2*data.barStyle.strokeWidth"
          :stroke-opacity="data.barStyle.strokeOpacity" />
        <rect v-for="(update, index) in bar.updates" :key="index" data-rnn-update
          :x="bar.x" :width="bar.width" :y="update.y" :height="update.height"
          :fill="update.color" :fill-opacity="data.updateOpacity" />
        <template v-if="data.guide && bar.flowColor">
          <line :x1="bar.center" :x2="bar.center" :y1="plot.y-data.guide.height" :y2="bar.cursor"
            :stroke="bar.flowColor" :stroke-width="data.guide.width" />
          <line :x1="bar.center" :x2="bar.center" :y1="bar.cursor" :y2="plot.y"
            :stroke="data.guide.trackColor" :stroke-width="data.guide.width" />
          <polygon data-rnn-guide :fill="data.guide.pointerColor"
            :points="`${bar.center-data.guide.width*1.5},${bar.cursor} ${bar.center+data.guide.width*1.5},${bar.cursor} ${bar.center},${bar.cursor+data.guide.pointerHeight}`" />
        </template>
      </g>
      <line :x1="plot.x" :x2="plot.x+plot.width" :y1="zero" :y2="zero"
        :stroke="data.barStyle.stroke" :stroke-width="data.barStyle.strokeWidth/2" />
      <g font-family="Arial, sans-serif">
        <text v-for="tick in data.ticks" :key="tick.kind" :x="tick.origin[0]" :y="tick.origin[1]"
          :font-size="tick.size" :fill="tick.color">{{ tick.kind === 'negative' ? -data.maxValue : data.maxValue }}</text>
        <text v-if="data.word" data-rnn-word :font-size="data.word.size" :fill="data.word.color"
          :transform="`translate(${data.word.origin.join(' ')}) rotate(90)`">{{ data.word.value }}</text>
      </g>
    </template>
    <template v-else-if="'units' in data">
      <rect v-bind="plot" fill="gray" :fill-opacity="data.backgroundOpacity"
        stroke="black" :stroke-width="data.borderWidth" :stroke-opacity="data.borderOpacity" />
      <rect v-for="(cell, index) in cells" :key="index" data-rnn-memory
        :x="cell.x" :y="cell.y" :width="data.cellSize[0]" :height="data.cellSize[1]"
        :fill="cell.color" :fill-opacity="cell.opacity" />
    </template>
    <template v-else-if="'weighted' in data">
      <rect v-bind="plot" fill="white" :stroke="data.stroke" :stroke-width="data.strokeWidth" />
      <g v-for="bar in weighted" :key="bar.x" :stroke="data.stroke" :stroke-width="data.strokeWidth">
        <polygon :fill="bar.color" fill-opacity=".6" stroke="none"
          :points="`${bar.x},${plot.y-data.guideHeight} ${bar.x+bar.width},${plot.y-data.guideHeight}
             ${bar.x+(bar.width+bar.retainedWidth)/2},${plot.y} ${bar.x+(bar.width-bar.retainedWidth)/2},${plot.y}`" />
        <rect data-rnn-weight :x="bar.x" :y="plot.y+plot.height-Math.max(0,bar.prior)*plot.height" :width="bar.width"
          :height="Math.max(0,bar.prior)*plot.height" :fill="bar.color" fill-opacity=".4" />
        <rect :x="bar.x" :y="plot.y+plot.height-(bar.prior+Math.max(0,bar.change))*plot.height" :width="bar.width"
          :height="Math.abs(bar.change)*plot.height" :fill="bar.change>=0 ? bar.color : 'white'" fill-opacity=".8" />
      </g>
    </template>
    <g v-else :transform="`translate(${data.center.join(' ')})`">
      <g v-for="(sector,index) in sectors" :key="index" :stroke="data.stroke" :stroke-width="data.strokeWidth">
        <path data-rnn-radial :d="sector.aggregate" :fill="sector.color" fill-opacity=".7" />
        <path :d="sector.change" :fill="sector.color" :fill-opacity="sector.opacity" />
        <path :d="sector.band" fill="none" />
      </g>
    </g>
  </svg>
</template>
