<script setup lang="ts">
import {ref, shallowRef, useId, watch} from 'vue';
import {ruleMatrixFidelityGeometry, type RuleMatrixFidelityGeometry, type RuleMatrixFidelityInput} from './rulematrix-fidelity';

const props = withDefaults(defineProps<{data: RuleMatrixFidelityInput; showArc?: boolean; showLabel?: boolean}>(),
  {showArc: true, showLabel: true});
const uid = useId();
const model = shallowRef<RuleMatrixFidelityGeometry>();
const error = ref('');

watch(() => props.data, data => {
  try {
    model.value = ruleMatrixFidelityGeometry(data);
    error.value = '';
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
}, {deep: true, immediate: true});
</script>

<template>
  <svg v-if="model" role="img" :aria-labelledby="uid + '-title'" :viewBox="model.viewBox.join(' ')"
    :data-input-kind="model.inputKind" :data-rule-fidelity-state="model.state"
    :data-rule-fidelity-level="model.level ?? 'unknown'" :data-rule-fidelity-ratio="model.ratio ?? 'unknown'"
    :data-rule-fidelity-percent="model.printedPercent ?? 'unknown'" :data-rule-fidelity-sweep="model.sweepDegrees ?? 'unknown'"
    :data-rule-fidelity-coverage="model.coveredCount ?? 'unknown'" :data-rule-fidelity-agreements="model.agreementCount ?? 'unknown'">
    <title :id="uid + '-title'">Rule fidelity {{ model.printedPercent === null ? 'Unknown' : model.printedPercent + '%' }}</title>
    <rect :width="model.viewBox[2]" :height="model.viewBox[3]" :fill="model.background" />
    <path v-if="showArc && model.arcPath" :d="model.arcPath" :fill="model.arcColor" data-rule-fidelity-arc />
    <text v-if="showLabel" :x="model.label.baseline[0]" :y="model.label.baseline[1]"
      :text-anchor="model.label.anchor" :font-size="model.label.fontSize" :fill="model.label.color"
      font-family="Arial, Helvetica, sans-serif" data-rule-fidelity-label>{{ model.label.text }}</text>
  </svg>
  <p v-if="error" role="alert" data-rule-fidelity-error>{{ error }}</p>
  <p v-else-if="model?.state === 'no-coverage'" role="status">No samples satisfy this rule.</p>
  <p v-else-if="model?.state === 'unknown'" role="status">Unknown rule fidelity.</p>
</template>
