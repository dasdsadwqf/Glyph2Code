<script setup lang="ts">
import { computed, useId } from 'vue';
import { annularPath } from '../smartadp';
import { correlationColor, ensemblePublicationAppearance, ensembleRanks, type EnsembleCorrelationData } from './ensemble-correlation';
import { ensembleDiagonalDisplay } from './ensemble-diagonal-display';

const props = defineProps<{ data: EnsembleCorrelationData; autoExtent?: boolean }>();
const clip = useId();
const publication = computed(() => props.data.label ? ensemblePublicationAppearance(props.data.publicationAppearance) : undefined);
const diagonal = computed(() => publication.value ? ensembleDiagonalDisplay(props.data) : undefined);
const card = computed(() => diagonal.value?.cardRect ?? [0, 0, ...props.data.frame]);
const labelTransform = computed(() => {
  const source = publication.value;
  if (!source) return undefined;
  const [x,y] = source.labelOffset;
  return `translate(${x} ${y}) scale(${source.labelScaleX} 1)`;
});
const ranksAt = (r: number) => ensembleRanks(0, r, props.data.barScale, props.data.left, props.data.right,
  props.data.startAngle, props.data.endAngle);
const perimeter = computed(() => ranksAt(props.data.radius-props.data.ringWidth*.22));
const visibleRanks = computed(() => [...perimeter.value.left, ...perimeter.value.right].filter(rank => rank.length > 0));
const viewBox = computed(() => {
  const [width, height] = props.data.frame;
  if (!props.autoExtent) return `0 0 ${width} ${height}`;

  const [cx, cy] = props.data.center;
  const padding = props.data.rankWidth / 2;
  let [left, top, right, bottom] = [0, 0, width, height];
  for (const rank of visibleRanks.value) {
    left = Math.min(left, cx + Math.min(rank.x, rank.tipX) - padding);
    top = Math.min(top, cy + Math.min(rank.y, rank.tipY) - padding);
    right = Math.max(right, cx + Math.max(rank.x, rank.tipX) + padding);
    bottom = Math.max(bottom, cy + Math.max(rank.y, rank.tipY) + padding);
  }
  return [left, top, right - left, bottom - top].join(' ');
});
const edge = computed(() => ranksAt(props.data.diskRadius));
const links = computed(() => props.data.matches.flatMap(([a,b]) => {
  const left = edge.value.left[a];
  const right = edge.value.right[b];
  return left && right ? [{ x1: left.x, y1: left.y, x2: right.x, y2: right.y }] : [];
}));
const fill = computed(() => props.data.diskTone ? `rgb(${props.data.diskTone.join(' ')})` : correlationColor(props.data.correlation, props.data.colorCalibration));
const cardFill = computed(() => {
  const channel = Math.round(255-255*Math.max(0,Math.min(1,props.data.weightTone ?? 0)));
  return `rgb(255 ${channel} ${channel})`;
});
</script>

<template>
  <svg role="img" aria-label="EnsembleLens radial rank comparison" :viewBox="viewBox">
    <rect v-if="data.label" :x="diagonal ? card[0] : undefined" :y="diagonal ? card[1] : undefined"
      :width="card[2]! - card[0]!" :height="card[3]! - card[1]!" :fill="cardFill" data-ensemble-weight />
    <g :transform="`translate(${data.center.join(' ')})`">
      <circle :r="data.diskRadius" :fill="fill" data-ensemble-correlation />
      <defs><clipPath :id="clip"><circle :r="data.diskRadius" /></clipPath></defs>
      <g v-if="diagonal" :clip-path="`url(#${clip})`" shape-rendering="crispEdges" data-ensemble-matches>
        <rect v-for="strip in diagonal.strips" :key="strip.y" :x="-data.diskRadius" :y="strip.y"
          :width="2 * data.diskRadius" height="1" :fill="`rgb(${strip.rgb.join(' ')})`" :data-ensemble-guide="strip.guideIndex" />
      </g>
      <g v-else :clip-path="`url(#${clip})`" stroke="#808080"
        :stroke-width="publication?.matchStrokeWidth ?? data.radius*.026"
        :stroke-opacity="publication?.matchOpacity ?? '.31'"
        data-ensemble-matches>
        <line v-for="(link,index) in links" :key="index" v-bind="link" :data-ensemble-link="index" />
      </g>
      <path v-for="start in [-84,96]" :key="start"
        :d="annularPath(0,0,data.radius+data.ringWidth/2,data.radius-data.ringWidth/2,start,start+168)"
        fill="#808080" />
      <line v-for="(r,index) in visibleRanks" :key="index"
        :x1="r.x" :y1="r.y" :x2="r.tipX" :y2="r.tipY" :stroke="r.fill" :stroke-width="data.rankWidth"
        :data-ensemble-side="r.side" :data-ensemble-rank-index="r.index" data-ensemble-rank />
      <text v-if="data.label" text-anchor="middle" dominant-baseline="central"
        :font-family="publication?.labelFontFamily ? 'Segoe UI, Arial, sans-serif' : 'Arial, sans-serif'"
        :font-size="publication?.labelFontSize ?? data.radius*.83"
        :font-weight="diagonal ? 'normal' : undefined"
        :fill="publication ? '#000' : '#111'" :transform="labelTransform"
        :stroke="publication ? '#000' : undefined" :stroke-width="publication?.labelStrokeWidth"
        :stroke-linejoin="publication ? 'round' : undefined">{{ data.label }}</text>
    </g>
  </svg>
</template>
