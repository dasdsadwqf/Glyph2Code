<script setup lang="ts">
import { computed, useId } from 'vue';
import { smartBrushGeometry, type SmartBrushData } from './smart-brush';
import { brushPublicationAppearance, translatedArrowPoints, type SmartBrushPublicationAppearance } from './smart-brush-appearance';

const props = defineProps<{ data: SmartBrushData & { publicationAppearance?: SmartBrushPublicationAppearance } }>();
const filterId = 'smart-brush-' + useId();
const result = computed(() => {
  try {
    const source = brushPublicationAppearance(props.data);
    const g = smartBrushGeometry(props.data);
    const arrows = g.arrows.map(arrow => {
      const shape = source?.arrows?.[arrow.direction];
      return { ...arrow, polygon: translatedArrowPoints(arrow.points, props.data.axisX, shape?.centerX), rims: shape?.rims };
    });
    return { g, source, arrows, error: '' };
  } catch (e) {
    return { g: null, source: undefined, arrows: [], error: e instanceof Error ? e.message : String(e) };
  }
});
</script>

<template>
  <p v-if="result.error" role="status">{{ result.error }}</p>
  <svg v-else :viewBox="result.g!.viewBox.join(' ')" role="img" aria-label="Smart Brushing 区间范围 glyph"
       :data-summary-status="result.g!.status" :data-row-count="result.g!.count ?? 'unknown'"
       :data-selected-count="result.g!.selectedCount ?? 'unknown'" :data-width-clamped="result.g!.widthClamped">
    <title>{{ result.g!.groupId }} · {{ result.g!.status }}</title>
    <defs v-if="data.softness">
      <filter :id="filterId" filterUnits="userSpaceOnUse" :x="result.g!.viewBox[0]" :y="result.g!.viewBox[1]"
              :width="result.g!.viewBox[2]" :height="result.g!.viewBox[3]" color-interpolation-filters="sRGB">
        <feGaussianBlur :stdDeviation="data.softness"/>
      </filter>
    </defs>
    <g :opacity="data.opacity" :filter="data.softness ? `url(#${filterId})` : undefined">
      <line :x1="data.axisX" :x2="data.axisX" :y1="data.axisY[0]" :y2="data.axisY[1]"
            :stroke="data.axisColor" :stroke-width="data.axisWidth" data-smart-brush-axis/>
      <g v-for="(b,i) in result.g!.bins" :key="i" :data-bin-count="b.count ?? 'unknown'"
         :data-left-angle="b.leftAngle ?? 'unknown'" :data-right-angle="b.rightAngle ?? 'unknown'" data-smart-brush-bin>
        <polygon v-if="b.leftWidth || b.rightWidth" :points="b.points.map(p => p.join(',')).join(' ')" :fill="b.color"
                 :stroke="data.outlineColor" :stroke-width="result.source?.histogram?.outlineWidth ?? data.outlineWidth"
                 :stroke-opacity="result.source?.histogram?.outlineOpacity" stroke-linejoin="miter"/>
        <template v-if="data.showLeft && data.showRight && (b.leftWidth || b.rightWidth)">
          <template v-if="result.source?.divider">
            <rect :x="data.axisX-result.source.divider.leftWidth" :y="b.top" :width="result.source.divider.leftWidth"
                  :height="b.height" :opacity="result.source.divider.leftOpacity" data-smart-brush-source-divider="left"/>
            <rect :x="data.axisX" :y="b.top" :width="result.source.divider.rightWidth"
                  :height="b.height" :opacity="result.source.divider.rightOpacity" data-smart-brush-source-divider="right"/>
          </template>
          <line v-else :x1="data.axisX" :x2="data.axisX" :y1="b.top" :y2="b.top+b.height"
                :stroke="data.outlineColor" :stroke-width="data.outlineWidth"/>
        </template>
      </g>
      <template v-for="(arrow,i) in result.arrows" :key="i">
        <template v-if="arrow.rims">
          <polygon :points="arrow.polygon" stroke="#000000" fill="#000000"
                   :stroke-width="2*(arrow.rims.innerWidth+arrow.rims.outerWidth)" :opacity="arrow.rims.outerOpacity"
                   data-smart-brush-source-rim="outer"/>
          <polygon :points="arrow.polygon" :stroke="arrow.rims.innerPaint" :fill="arrow.rims.innerPaint"
                   :stroke-width="2*arrow.rims.innerWidth" data-smart-brush-source-rim="inner"/>
        </template>
        <polygon :points="arrow.polygon" :fill="arrow.color" :stroke="arrow.rims ? 'none' : data.outlineColor"
                 :stroke-width="arrow.rims ? undefined : data.outlineWidth" :data-smart-brush-arrow="arrow.direction"/>
      </template>
      <rect v-if="result.g!.status==='unknown' && result.g!.brushY" :x="data.axisX-3" :y="result.g!.brushY[0]"
            width="6" :height="result.g!.brushY[1]-result.g!.brushY[0]" fill="none"
            :stroke="data.axisColor" stroke-dasharray="3 3" data-unknown-brush/>
      <circle v-if="result.g!.status==='empty'" :cx="data.axisX" :cy="(data.axisY[0]+data.axisY[1])/2"
              r="2" fill="#ffffff" :stroke="data.axisColor" data-empty-brush/>
    </g>
  </svg>
</template>
