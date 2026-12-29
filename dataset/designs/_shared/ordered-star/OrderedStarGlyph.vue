<script setup lang="ts">
import { computed } from 'vue';
import { orderedStarGeometry, orderedStarPixelPath, type OrderedStarData, type OrderedStarSourceAxis, type OrderedStarSourceContext } from '../ordered-star';

const props = withDefaults(defineProps<OrderedStarData & {
  sourceAxes?: readonly (OrderedStarSourceAxis & {strokeOpacity?: number})[];
}>(),{showContour:true});
function sourceOpacity(axis: OrderedStarSourceAxis) {
  const opacity = 'strokeOpacity' in axis ? axis.strokeOpacity : undefined;
  if (opacity === undefined) return undefined;
  if (typeof opacity !== 'number' || !Number.isFinite(opacity) || opacity < 0 || opacity > 1) {
    throw Error('Source axis opacity must lie between 0 and 1.');
  }
  return opacity;
}
const result = computed(() => {
  try {
    const geometry = orderedStarGeometry(props);
    if ('sourceLayers' in geometry) {
      geometry.sourceLayers?.forEach(layer => { if (layer.kind === 'axis') sourceOpacity(layer.axis); });
    }
    return {geometry,error:''};
  } catch (error) {
    return {geometry:null,error:error instanceof Error ? error.message : String(error)};
  }
});
const axes = computed(()=>result.value.geometry?.axes??[]);
const points = computed(()=>result.value.geometry?.points??'');
const quality=computed(()=>props.renderStyle==='quality-metrics');
const dosfa=computed(()=>props.renderStyle==='dosfa');
const pixelGrid = computed(() => dosfa.value && props.nativePixelGrid);
const pixels = computed(() => pixelGrid.value ? orderedStarPixelPath(props.center, axes.value, props.showContour) : '');
const sourceOutline = computed(() => props.renderStyle === 'source-outline');
const sourceLayers = computed(() => {
  const geometry = result.value.geometry;
  return geometry && 'sourceLayers' in geometry ? geometry.sourceLayers : [];
});

function contextPaintAttrs(paint: OrderedStarSourceContext) {
  return {
    fill: paint.fill ?? 'none',
    'fill-opacity': paint.fillOpacity,
    'fill-rule': paint.fillRule,
    stroke: paint.stroke,
    'stroke-width': paint.strokeWidth,
    'stroke-opacity': paint.strokeOpacity,
    'stroke-linecap': paint.lineCap,
    'stroke-linejoin': paint.lineJoin,
    'stroke-dasharray': paint.dash?.join(' '),
  };
}
</script>

<template>
  <p v-if="result.error" role="status">{{ result.error }}</p>
  <svg v-else :viewBox="result.geometry!.viewBox" role="img" aria-label="Coordinate ordering star glyph"
    :overflow="sourceOutline ? 'hidden' : undefined"
    :shape-rendering="sourceOutline ? (shapeRendering ?? 'geometricPrecision') : dosfa ? (shapeRendering ?? 'crispEdges') : undefined">
    <polygon v-if="renderStyle === 'filled-study'" :points="points" fill="#b7d1ed" />
    <template v-if="sourceOutline">
      <template v-for="(layer, index) in sourceLayers" :key="layer.seqno ?? index">
        <line v-if="layer.kind === 'axis'" :data-ordered-star-source-axis="layer.index"
          :data-ordered-star-source-seqno="layer.seqno"
          :x1="layer.axis.from[0]" :y1="layer.axis.from[1]" :x2="layer.axis.to[0]" :y2="layer.axis.to[1]"
          :stroke="layer.axis.color" :stroke-width="layer.axis.strokeWidth" :stroke-dasharray="layer.axis.dash?.join(' ')"
          :stroke-opacity="sourceOpacity(layer.axis)"
          stroke-linecap="butt" />
        <polygon v-else-if="layer.kind === 'contour'" :points="points" fill="none" :stroke="dataClass"
          :stroke-width="strokeWidth" stroke-linejoin="round"
          :stroke-linecap="layer.seqno === undefined ? undefined : 'square'"
          :data-ordered-star-source-seqno="layer.seqno" data-channel="ordered-star" />
        <rect v-else-if="layer.paint.shape.kind === 'rect'" v-bind="contextPaintAttrs(layer.paint)"
          :data-ordered-star-context="layer.seqno" :data-ordered-star-source-seqno="layer.seqno"
          :x="layer.paint.shape.bounds[0]" :y="layer.paint.shape.bounds[1]"
          :width="layer.paint.shape.bounds[2] - layer.paint.shape.bounds[0]"
          :height="layer.paint.shape.bounds[3] - layer.paint.shape.bounds[1]" />
        <path v-else v-bind="contextPaintAttrs(layer.paint)" :d="layer.path"
          :data-ordered-star-context="layer.seqno" :data-ordered-star-source-seqno="layer.seqno" />
      </template>
    </template>
    <path v-else-if="pixelGrid" data-channel="ordered-star-pixels" :d="pixels" :fill="dataClass" />
    <template v-else>
      <line v-for="(axis, i) in axes" :key="i" :x1="center[0]" :y1="center[1]"
        :x2="quality || dosfa || renderStyle === 'filled-study' ? axis.point.x : axis.end.x"
        :y2="quality || dosfa || renderStyle === 'filled-study' ? axis.point.y : axis.end.y"
        :stroke="dosfa ? dataClass : quality ? '#a5a5a5' : renderStyle === 'filled-study' ? '#aabcd1' : '#848484'" :stroke-width="dosfa ? (axisStrokeWidth ?? strokeWidth) : quality ? (axisStrokeWidth ?? radius * .014) : radius * .014"
        :stroke-dasharray="quality || dosfa || renderStyle === 'filled-study' ? undefined : `${radius * .09} ${radius * .045}`" />
    </template>
    <polygon v-if="!sourceOutline && !pixelGrid && (dosfa ? showContour !== false && axes.length>1 : !quality || showContour !== false)" :points="points"
      fill="none" :stroke="dataClass"
      :stroke-width="strokeWidth" stroke-linejoin="round" data-channel="ordered-star" />
    <circle v-if="!dosfa && !sourceOutline" :cx="center[0]" :cy="center[1]" :r="quality ? (markerRadius ?? radius * .065) : radius * (renderStyle === 'filled-study' ? .03 : .045)"
      :fill="quality ? (markerColor ?? '#eb7c37') : renderStyle === 'filled-study' ? '#808082' : '#222'"
      :stroke="quality ? 'white' : undefined" :stroke-width="quality ? (markerRadius ?? radius * .065) * .45 : undefined" />
    <template v-if="quality && labels">
      <text v-for="(axis,i) in axes" :key="`label-${i}`"
        :x="axis.end.x + Math.cos(axis.angle*Math.PI/180)*(labelOffset ?? radius*.2)"
        :y="axis.end.y + Math.sin(axis.angle*Math.PI/180)*(labelOffset ?? radius*.2)"
        text-anchor="middle" dominant-baseline="central" font-family="Times New Roman,serif" :font-size="labelFontSize ?? radius*.2" fill="#222">D<tspan baseline-shift="sub" font-size="70%">{{ axis.index+1 }}</tspan></text>
    </template>
  </svg>
</template>
