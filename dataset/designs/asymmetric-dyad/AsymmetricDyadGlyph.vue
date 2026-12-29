<script setup lang="ts">
import {ref, shallowRef, useId, watch} from 'vue';
import {asymmetricDyadGeometry, type AsymmetricDyadData} from './asymmetric-dyad';

const props = withDefaults(defineProps<{
  data: AsymmetricDyadData;
  showAxis?: boolean;
  showPivots?: boolean;
  showRatings?: boolean;
}>(), {showAxis: true, showPivots: true, showRatings: true});

const uid = useId();
const model = shallowRef<ReturnType<typeof asymmetricDyadGeometry>>();
const error = ref('');
watch(() => props.data, data => {
  try {
    model.value = asymmetricDyadGeometry(data);
    error.value = '';
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
}, {deep: true, immediate: true});
</script>

<template>
  <svg v-if="model" :viewBox="model.viewBox.join(' ')" role="img" :aria-labelledby="`${uid}-title`"
    :data-input-kind="model.inputKind" :data-asymmetric-dyad-mode="model.mode" :data-row-count="model.rows.length">
    <title :id="`${uid}-title`">Bidirectional relationship time series, {{ model.rows.length }} rows from bottom to top.</title>
    <rect :width="model.viewBox[2]" :height="model.viewBox[3]" :fill="model.background" />
    <g v-for="row in model.rows" :key="row.index" :data-dyad-row="row.index"
      :data-ego="row.ego ?? 'unknown'" :data-alter="row.alter ?? 'unknown'"
      :data-difference="row.difference ?? 'unknown'" :data-angle-degrees="row.angleDegrees ?? undefined">
      <line v-for="mark in showRatings ? row.marks : []" :key="mark.role" :x1="mark.x1" :x2="mark.x2"
        :y1="mark.y1" :y2="mark.y2" :stroke="mark.color" :stroke-width="model.barWidth" :data-dyad-mark="mark.role" />
      <circle v-if="showPivots && row.pivot" :cx="row.pivot.x" :cy="row.pivot.y" :r="row.pivot.radius"
        :fill="row.pivot.color" data-dyad-pivot />
    </g>
    <line v-if="showAxis && model.axis" :x1="model.centerX" :x2="model.centerX"
      :y1="model.axis.top" :y2="model.axis.bottom" :stroke="model.ink" :stroke-width="model.axis.width" data-dyad-axis />
  </svg>
  <p v-if="error" role="status" data-dyad-error>{{ error }}</p>
</template>
