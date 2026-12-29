<script setup lang="ts">
import { computed, useId } from 'vue';
import {
  scalarUncertaintyGeometry, scalarUncertaintySectorPath, type ScalarUncertaintyData,
} from './scalar-uncertainty';

const props = defineProps<{ data: ScalarUncertaintyData }>();
const clipId = `scalar-uncertainty-plot-${useId()}`;
const result = computed(() => {
  try {
    return { model: scalarUncertaintyGeometry(props.data), error: '' };
  } catch (error) {
    return { model: null, error: error instanceof Error ? error.message : 'Invalid ScalarUncertainty input' };
  }
});
const model = computed(() => result.value.model);
const uniformRecord = computed(() => {
  const regions = model.value?.regions;
  return props.data.inputKind === 'record' && !!regions?.length && regions.every(region => region.fill === regions[0].fill);
});
const descriptions = {
  'display-proxy': 'Measured from the published figure. Original distribution unknown',
  unknown: 'Unknown distribution',
  empty: 'Empty distribution record',
  zero: 'All distribution component weights are zero',
} as const;
const description = computed(() => {
  if (!model.value) return undefined;
  if (model.value.state === 'known') return `${model.value.summary.components?.length} positive-weight components`;
  return descriptions[model.value.state];
});

function markAttributes(region: ReturnType<typeof scalarUncertaintyGeometry>['regions'][number]) {
  return {
    'data-scalar-region': region.id,
    'data-component-id': region.componentId,
    'data-role': region.role,
    'data-value': region.value,
    'data-fraction': region.fraction,
    'data-color-fraction': region.colorFraction,
    'data-inner': region.inner,
    'data-outer': region.outer,
    'data-start': region.start,
    'data-end': region.end,
    // Single-color plots use their solid backing to avoid rounding during repeated edge blending.
    'fill-opacity': uniformRecord.value && region.kind !== 'rect' ? 0 : undefined,
  };
}
</script>

<template>
  <svg
    v-if="model" :viewBox="model.viewBox.join(' ')" role="img" aria-label="ScalarUncertainty distribution glyph"
    :data-input-kind="data.inputKind" :data-scalar-mode="model.mode" :data-scalar-status="model.state"
    :data-scalar-record-id="model.recordId ?? undefined"
  >
    <desc>{{ description }}</desc>
    <rect :width="model.viewBox[2]" :height="model.viewBox[3]" fill="#ffffff" data-scalar-background="" />
    <defs>
      <clipPath :id="clipId" clipPathUnits="userSpaceOnUse">
        <rect :x="model.plot[0]" :y="model.plot[1]" :width="model.plot[2]" :height="model.plot[3]" />
      </clipPath>
    </defs>
    <g :clip-path="`url(#${clipId})`" data-scalar-plot="">
      <rect
        v-if="model.pieBackground !== null" :fill="model.pieBackground"
        :x="model.plot[0]" :y="model.plot[1]" :width="model.plot[2]" :height="model.plot[3]"
      />
      <template v-for="region in model.regions" :key="region.id">
        <rect
          v-if="region.kind === 'rect'" v-bind="markAttributes(region)" :fill="region.fill"
          :x="region.x" :y="region.y" :width="region.width" :height="region.height"
        />
        <circle
          v-else-if="region.kind === 'circle'" v-bind="markAttributes(region)" :fill="region.fill"
          :cx="region.cx" :cy="region.cy" :r="region.r"
        />
        <path v-else v-bind="markAttributes(region)" :fill="region.fill" :d="scalarUncertaintySectorPath(region)" />
      </template>
    </g>
  </svg>
  <p v-else role="status">{{ result.error }}</p>
</template>
