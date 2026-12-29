<script setup lang="ts">
import { computed } from 'vue';
import { fluxFlowThreadGeometry, type FluxFlowInput } from './fluxflow-thread';

const props = defineProps<{ data: FluxFlowInput }>();
const result = computed(() => {
  try {
    return { scene: fluxFlowThreadGeometry(props.data), error: '' };
  } catch (error) {
    return { scene: null, error: error instanceof Error ? error.message : String(error) };
  }
});
</script>

<template>
  <p v-if="!result.scene" role="status">{{ result.error }}</p>
  <svg v-else :viewBox="`0 0 ${result.scene.frame.join(' ')}`" overflow="hidden" role="img"
    aria-label="FluxFlow repost thread glyph" :data-input-kind="data.inputKind" xmlns="http://www.w3.org/2000/svg">
    <rect v-if="result.scene.timeline && !result.scene.compoundPaint?.timelineJoin"
      v-bind="result.scene.timeline" data-fluxflow-role="timeline-context" />
    <g v-if="result.scene.compoundPaint" :data-fluxflow-paint="result.scene.compoundPaint.timelineJoin ? 'linear-cutout' : 'compound-outline'">
      <path :d="result.scene.compoundPaint.clockBackground" :fill="result.scene.timeColor" data-fluxflow-role="clock" />
      <path :d="result.scene.compoundPaint.sentiment" :fill="result.scene.sentimentColor ?? undefined" data-fluxflow-role="sentiment-disc" />
      <path :d="result.scene.compoundPaint.sentimentRim" :fill="result.scene.outlineColor" fill-rule="evenodd"
        data-fluxflow-role="sentiment-rim" />
      <path :d="result.scene.compoundPaint.anomaly" :fill="result.scene.anomalyColor ?? undefined" data-fluxflow-role="anomaly-volume" />
      <path :d="result.scene.compoundPaint.outline" :fill="result.scene.outlineColor" fill-rule="evenodd" data-fluxflow-role="outer-rim" />
      <template v-if="result.scene.compoundPaint.timelineJoin">
        <rect v-bind="result.scene.timeline!" data-fluxflow-role="timeline-context" />
        <path :d="result.scene.compoundPaint.timelineJoin" :fill="result.scene.outlineColor" data-fluxflow-role="timeline-join" />
      </template>
    </g>
    <circle v-else-if="result.scene.outerRadius !== null && result.scene.anomalyColor"
      :cx="result.scene.center[0]" :cy="result.scene.center[1]" :r="result.scene.outerRadius"
      :fill="result.scene.anomalyColor" data-fluxflow-role="anomaly-volume" />
    <circle v-if="!result.scene.compoundPaint && result.scene.fullClock && result.scene.outerRadius !== null"
      :cx="result.scene.center[0]" :cy="result.scene.center[1]" :r="result.scene.outerRadius"
      :fill="result.scene.timeColor" data-fluxflow-role="clock" />
    <path v-else-if="!result.scene.compoundPaint && result.scene.timePath" :d="result.scene.timePath" :fill="result.scene.timeColor" data-fluxflow-role="clock" />
    <path v-if="!result.scene.compoundPaint && result.scene.rimPath" :d="result.scene.rimPath" :stroke="result.scene.outlineColor"
      :stroke-width="result.scene.outlineWidth" fill="none" stroke-linejoin="miter" data-fluxflow-role="outer-rim" />
    <circle v-else-if="!result.scene.compoundPaint && result.scene.outerRadius !== null && !result.scene.fullClock"
      :cx="result.scene.center[0]" :cy="result.scene.center[1]" :r="result.scene.outerRadius"
      :stroke="result.scene.outlineColor" :stroke-width="result.scene.outlineWidth" fill="none" data-fluxflow-role="outer-rim" />
    <circle v-if="!result.scene.compoundPaint && result.scene.sentimentColor" :cx="result.scene.center[0]" :cy="result.scene.center[1]"
      :r="result.scene.sentimentRadius" :fill="result.scene.sentimentColor" :stroke="result.scene.outlineColor"
      :stroke-width="result.scene.outlineWidth" data-fluxflow-role="sentiment-disc" />
  </svg>
</template>
