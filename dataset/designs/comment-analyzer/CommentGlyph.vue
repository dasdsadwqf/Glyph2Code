<script setup lang="ts">
import { computed } from 'vue';
import { annularPath } from '../_shared/smartadp';
import { commentDimensionColors, commentStanceColors, projectCommentGlyph, type CommentGlyphValues } from './comment-glyph';

const props = defineProps<{ values: CommentGlyphValues }>();
const frame = computed(() => projectCommentGlyph(props.values));
const reduced = computed(() => props.values.mode === 'reduced');
const schematicColors = ['#f00', '#f00', '#888', '#888', '#fff', '#00f', '#00f'];
</script>

<template>
  <svg viewBox="-54 -54 108 108" role="img" aria-label="Comment Analyzer comment glyph"
    xmlns="http://www.w3.org/2000/svg">
    <circle r="49" fill="#fff" :stroke="reduced ? '#cfcfcf' : '#d0d0d0'" :stroke-width="reduced ? 3 : 1.4" />
    <g v-if="values.aggregate && values.mode === 'indicator'">
      <path v-for="sector in frame.indicators" :key="`${sector.group}-${sector.slot}`"
        :d="annularPath(0, 0, frame.radius, 0, sector.start, sector.end)"
        :fill="commentDimensionColors[sector.group]" fill-opacity=".12"
        :stroke="commentDimensionColors[sector.group]" stroke-opacity=".55" stroke-width=".45" />
    </g>
    <g v-if="values.mode === 'dimension' || values.aggregate" fill="none" stroke="#aaa" stroke-opacity=".75" stroke-width=".7">
      <circle v-for="fraction in [.25, .5, .75, 1]" :key="fraction"
        :r="frame.radius * (values.aggregate?.scale === 'linear' ? fraction : Math.sqrt(fraction))" />
      <path v-if="values.mode === 'dimension'" d="M-32 0H32 M0 -32V32" />
    </g>
    <circle v-if="frame.sizeArc?.full" data-size-arc r="49.5" fill="none" stroke="#111" stroke-width="2.6" />
    <path v-else-if="frame.sizeArc" data-size-arc
      :d="annularPath(0, 0, 50.8, 48.2, frame.sizeArc.start, frame.sizeArc.end)" fill="#111" />
    <path v-for="sector in frame.indicators.filter(item => item.value > 0)" :key="`${sector.group}-${sector.slot}`"
      :data-indicator="`${sector.group}-${sector.slot}`" :data-value="sector.value"
      :d="annularPath(0, 0, sector.radius, 0, sector.start, sector.end)"
      :fill="commentDimensionColors[sector.group]" stroke="#929292" stroke-width="1.4" />
    <g v-for="sector in frame.stances" :key="sector.category" :data-stance="sector.category">
      <circle v-if="sector.full" :r="(48 + frame.stanceInner) / 2" fill="none"
        :stroke="(reduced ? schematicColors : commentStanceColors)[sector.category]"
        :stroke-width="48 - frame.stanceInner" />
      <path v-else :d="annularPath(0, 0, 48, frame.stanceInner, sector.start, sector.end)"
        :fill="(reduced ? schematicColors : commentStanceColors)[sector.category]" />
    </g>
    <circle v-if="reduced" :r="frame.stanceInner" fill="#fff" stroke="#cfcfcf" stroke-width="3.5" />
  </svg>
</template>
