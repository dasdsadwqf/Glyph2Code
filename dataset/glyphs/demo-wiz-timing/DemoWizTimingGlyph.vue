<script setup lang="ts">
import { ref, shallowRef, watch } from 'vue';
import { demoWizGeometry, type DemoWizGeometry, type DemoWizInput } from '../_shared/demowiz-timing';

const props = defineProps<{ data: DemoWizInput }>();
const model = shallowRef<DemoWizGeometry | null>(null);
const error = ref('');

watch(() => props.data, data => {
  try {
    model.value = demoWizGeometry(data);
    error.value = '';
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
}, { deep: true, immediate: true });
</script>

<template>
  <svg v-if="model" :viewBox="model.viewBox.join(' ')" xmlns="http://www.w3.org/2000/svg" role="img"
    aria-label="DemoWiz 时间引导 glyph" overflow="hidden" :data-input-kind="model.inputKind" :data-mode="model.mode"
    :data-state="model.state" :data-source-key="model.sourceKey" :data-progress-fraction="model.progressFraction"
    :data-display-fraction="model.displayFraction" :data-remaining-seconds="model.remainingSeconds" :data-ring-count="model.displayedRingCount">
    <rect :x="model.viewBox[0]" :y="model.viewBox[1]" :width="model.viewBox[2]" :height="model.viewBox[3]" fill="white" />
    <g :transform="model.nativeToViewport ? `matrix(${model.nativeToViewport.join(' ')})` : undefined" :opacity="model.opacity">
      <template v-for="mark in model.marks" :key="mark.id">
        <path v-if="mark.kind === 'path'" :d="mark.d" :stroke="mark.stroke" :stroke-width="mark.strokeWidth"
          fill="none" stroke-linejoin="round" :opacity="mark.opacity" :data-demowiz-mark="mark.id" :data-demowiz-role="mark.role" />
        <circle v-else-if="mark.kind === 'circle'" :cx="mark.center[0]" :cy="mark.center[1]" :r="mark.radius"
          :stroke="mark.stroke" :stroke-width="mark.strokeWidth" fill="none" :opacity="mark.opacity"
          :data-demowiz-mark="mark.id" :data-demowiz-role="mark.role" />
        <polygon v-else :points="mark.points.map(point => point.join(',')).join(' ')" :fill="mark.fill"
          :opacity="mark.opacity" :data-demowiz-mark="mark.id" :data-demowiz-role="mark.role" :data-paint-sequence="mark.seqno" />
      </template>
    </g>
  </svg>
  <p v-if="error" role="status" data-demowiz-error>{{ error }}</p>
</template>
