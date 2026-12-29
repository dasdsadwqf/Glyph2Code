<script setup lang="ts">
import { computed } from 'vue';
import { dropoutStudyGeometry, type DropoutStudyInput } from './dropout-study-glyph';

const props = defineProps<{ data: DropoutStudyInput }>();
const glyph = computed(() => dropoutStudyGeometry(props.data));
const transform = computed(() => {
  const [sx, sy, tx, ty] = glyph.value.transform;
  return `matrix(${sx} 0 0 ${sy} ${tx} ${ty})`;
});
</script>

<template>
  <svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="DropoutSeer Fig. 4 glyph"
    :viewBox="`0 0 ${glyph.frame.join(' ')}`" overflow="hidden"
    :data-input-kind="data.inputKind" :data-dropout-study-mode="data.mode">
    <rect width="100%" height="100%" fill="white" />
    <g :transform="transform">
      <rect v-for="(mark,i) in glyph.rects" :key="i" :x="mark.x" :y="mark.y" :width="mark.width"
        :height="mark.height" :fill="mark.fill" :stroke="mark.stroke" :stroke-width="mark.strokeWidth"
        :data-dropout-study-role="mark.role" :data-click-channel="mark.channel" />
      <g v-if="glyph.donut" :transform="`translate(${glyph.donut.center.join(' ')})`">
        <template v-for="wedge in glyph.donut.wedges" :key="wedge.channel">
          <circle v-if="wedge.full" :r="(glyph.donut.outerRadius + glyph.donut.innerRadius)/2"
            fill="none" :stroke="wedge.fill" :stroke-width="glyph.donut.outerRadius - glyph.donut.innerRadius"
            data-dropout-study-role="click-sector" :data-click-channel="wedge.channel" />
          <path v-else :d="wedge.path" :fill="wedge.fill" data-dropout-study-role="click-sector"
            :data-click-channel="wedge.channel" />
        </template>
        <g v-if="glyph.donut.score" stroke="#333333" :stroke-width="glyph.donut.scoreWidth" fill="none"
          data-dropout-study-role="assignment-arc">
          <circle v-if="glyph.donut.score.full" :r="glyph.donut.score.radius" />
          <path v-else-if="glyph.donut.score.arc" :d="glyph.donut.score.arc" />
          <path v-if="glyph.donut.score.lower" :d="glyph.donut.score.lower" />
          <path v-if="glyph.donut.score.upper" :d="glyph.donut.score.upper" />
          <circle :cx="glyph.donut.score.dot.x" :cy="glyph.donut.score.dot.y" :r="glyph.donut.scoreDotRadius"
            fill="#222222" stroke="none" />
        </g>
      </g>
      <polyline v-for="(mark,i) in glyph.lines" :key="i" :points="mark.points.map(p=>p.join(',')).join(' ')"
        :stroke="mark.stroke" :stroke-width="mark.width" :stroke-dasharray="mark.dash" fill="none"
        :data-dropout-study-role="mark.role" />
      <circle v-for="(mark,i) in glyph.contextDots" :key="i" :cx="mark.center[0]" :cy="mark.center[1]"
        :r="mark.radius" :fill="mark.fill" data-dropout-study-role="publication-context" />
      <text v-for="(mark,i) in glyph.contextText" :key="i" :x="mark.at[0]" :y="mark.at[1]"
        :font-size="mark.size" font-family="serif" data-dropout-study-role="publication-context">{{ mark.text }}</text>
    </g>
  </svg>
</template>
