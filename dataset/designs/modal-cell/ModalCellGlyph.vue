<script setup lang="ts">
import { computed, useId } from 'vue';
import { modalCellGeometry, type ModalCellData } from './modal-cell';

const props = defineProps<{ data: ModalCellData }>();
const filterId = `modal-cell-soft-${useId()}`;
const result = computed(() => {
  try {
    return { model: modalCellGeometry(props.data), error: '' };
  } catch (error) {
    return { model: null, error: error instanceof Error ? error.message : 'Invalid ModalCell input' };
  }
});
const model = computed(() => result.value.model);
const descriptions = {
  'display-proxy': 'Measured from the source display. Original trip count unknown',
  unknown: 'Unknown trip count',
  empty: 'Empty record',
  zero: 'All trip counts are zero',
} as const;
const description = computed(() => {
  if (!model.value) return undefined;
  return model.value.state === 'known' ? `Total trips ${model.value.summary.total}` : descriptions[model.value.state];
});
</script>

<template>
  <svg
    v-if="model" :viewBox="model.viewBox.join(' ')" role="img" aria-label="ModalCell traffic flow glyph"
    :data-input-kind="data.inputKind" :data-modal-cell-mode="model.mode" :data-modal-cell-status="model.state"
    :data-modal-cell-record-id="model.recordId ?? undefined"
    :data-modal-cell-total="data.inputKind === 'record' ? model.summary.total ?? 'unknown' : undefined"
    :data-modal-cell-mode-totals="model.summary.modeTotals?.join(',')"
    :data-modal-cell-softness="model.softness || undefined"
  >
    <desc>{{ description }}</desc>
    <rect
      :x="model.viewBox[0]" :y="model.viewBox[1]" :width="model.viewBox[2]" :height="model.viewBox[3]"
      fill="#ffffff" data-modal-cell-background=""
    />
    <defs v-if="model.softness > 0">
      <filter :id="filterId" x="-10%" y="-10%" width="120%" height="120%" color-interpolation-filters="sRGB">
        <feGaussianBlur :stdDeviation="model.softness" />
      </filter>
    </defs>
    <g :filter="model.softness > 0 ? `url(#${filterId})` : undefined">
      <circle
        v-for="mark in model.circles" :key="mark.id" :data-modal-cell-circle="mark.id"
        :cx="mark.cx" :cy="mark.cy" :r="mark.r" :fill="mark.fill"
        :data-role="mark.role" :data-direction="mark.direction" :data-distance="mark.distance"
        :data-rank="mark.rank" :data-count="mark.count" :data-mode-id="mark.modeId"
      />
      <line
        v-for="mark in model.bars" :key="mark.id" :data-modal-cell-bar="mark.id"
        :x1="mark.x1" :y1="mark.y1" :x2="mark.x2" :y2="mark.y2" :stroke="mark.stroke" :stroke-width="mark.width"
        :data-role="mark.role" :data-direction="mark.direction" :data-distance="mark.distance"
        :data-rank="mark.rank" :data-count="mark.count" :data-mode-id="mark.modeId"
      />
    </g>
  </svg>
  <p v-else role="status">{{ result.error }}</p>
</template>
