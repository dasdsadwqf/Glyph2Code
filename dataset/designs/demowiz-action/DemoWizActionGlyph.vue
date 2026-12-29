<script setup lang="ts">
import {computed, ref, shallowRef, useId, watch} from 'vue';
import {demoWizActionGeometry, type DemoWizActionGeometry, type DemoWizActionInput} from './demowiz-action';

const props = withDefaults(defineProps<{data: DemoWizActionInput; showContext?: boolean;
  evaluationViewport?: readonly [number, number, number, number]}>(), {showContext: true});
const uid = useId();
const model = shallowRef<DemoWizActionGeometry>();
const error = ref('');
const viewport = computed(() => model.value?.inputKind === 'raw' && props.evaluationViewport
  ? props.evaluationViewport
  : [0, 0, ...(model.value?.frame ?? [0, 0])] as const);

watch(() => props.data, data => {
  try {
    model.value = demoWizActionGeometry(data);
    error.value = '';
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
}, {deep: true, immediate: true});
</script>

<template>
  <svg v-if="model" role="img" :viewBox="viewport.join(' ')" overflow="hidden"
    :aria-labelledby="uid + '-title'" :data-input-kind="model.inputKind" :data-demowiz-action-source="model.sourceKey"
    :data-demowiz-action-state="model.state" :data-demowiz-action-kind="model.actionKind"
    :data-demowiz-guide-kind="model.guideKind" :data-demowiz-action-delta="model.delta?.join(' ') ?? 'unknown'"
    :data-demowiz-action-distance="model.distance ?? 'unknown'" :data-demowiz-action-tip="model.renderedTip?.join(' ') ?? 'unknown'"
    :data-demowiz-action-time="model.timestamp ?? 'unknown'" :data-demowiz-next-time="model.nextTimestamp ?? 'unknown'">
    <title :id="uid + '-title'">DemoWiz Action cue</title>
    <rect :x="viewport[0]" :y="viewport[1]" :width="viewport[2]" :height="viewport[3]" fill="#ffffff" />
    <template v-for="(mark, i) in model.marks" :key="i">
      <circle v-if="mark.kind === 'circle'" :cx="mark.center[0]" :cy="mark.center[1]" :r="mark.radius"
        :fill="mark.fill" :stroke="mark.stroke" :stroke-width="mark.width" :data-demowiz-action-role="mark.role" />
      <line v-else-if="mark.kind === 'line'" :x1="mark.from[0]" :y1="mark.from[1]" :x2="mark.to[0]" :y2="mark.to[1]"
        :stroke="mark.stroke" :stroke-width="mark.width" :data-demowiz-action-role="mark.role" />
      <polygon v-else-if="mark.kind === 'polygon'" :points="mark.points" :fill="mark.fill" :stroke="mark.stroke"
        :stroke-width="mark.width" stroke-linejoin="round" :data-demowiz-action-role="mark.role" />
      <path v-else-if="mark.kind === 'path'" :d="mark.d" :stroke="mark.stroke" :stroke-width="mark.width"
        fill="none" stroke-linecap="butt" stroke-linejoin="round" :data-demowiz-action-role="mark.role" />
      <ellipse v-else-if="showContext && mark.kind === 'ellipse'" :cx="mark.center[0]" :cy="mark.center[1]"
        :rx="mark.radii[0]" :ry="mark.radii[1]" :stroke-width="mark.width" :stroke="mark.stroke"
        fill="#fefefe" :data-demowiz-action-role="mark.role" />
      <text v-else-if="showContext && mark.kind === 'text'" :x="mark.baseline[0]" :y="mark.baseline[1]"
        font-family="Arial, sans-serif" :font-size="mark.fontSize" text-anchor="middle"
        fill="#000000" :data-demowiz-action-role="mark.role">{{ mark.text }}</text>
    </template>
  </svg>
  <p v-if="error" role="alert" data-demowiz-action-error>{{ error }}</p>
  <p v-else-if="model?.state === 'unknown'" role="status">Unknown action position or offset.</p>
</template>
