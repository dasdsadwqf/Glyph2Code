<script setup lang="ts">
import {ref, shallowRef, useId, watch} from 'vue';
import {trajectoryChoiceGeometry, type TrajectoryChoiceGeometry, type TrajectoryChoiceInput} from './trajectory-choice';
import TrajectoryChoicePrintGlyph from './TrajectoryChoicePrintGlyph.vue';

const props = withDefaults(defineProps<{
  data: TrajectoryChoiceInput;
  showFrame?: boolean;
  showHead?: boolean;
}>(), {showFrame: true, showHead: true});

const uid = useId();
const image = shallowRef<TrajectoryChoiceGeometry>();
const error = ref('');

watch(() => props.data, data => {
  try {
    image.value = trajectoryChoiceGeometry(data);
    error.value = '';
  } catch (reason) {
    image.value = undefined;
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
}, {deep: true, immediate: true});
</script>

<template>
  <TrajectoryChoicePrintGlyph v-if="image && data.inputKind === 'display-proxy' && data.printProfile"
    :profile="data.printProfile" :show-head="showHead" />
  <svg v-else-if="image" role="img" :aria-labelledby="uid + '-title'" :viewBox="image.viewBox.join(' ')"
    :data-input-kind="image.inputKind" :data-trajectory-state="image.state"
    :data-trajectory-duration="image.duration ?? 'unknown'" :data-trajectory-tangent="image.terminalTangent?.join(' ') ?? 'unknown'"
    :data-trajectory-time-units="image.timeUnits ?? 'unknown'" :data-trajectory-space-units="image.spaceUnits ?? 'unknown'"
    :data-trajectory-sample-count="image.inputKind === 'record' ? image.positions.length : 'unknown'"
    :data-trajectory-tip="image.headTip?.join(' ')">
    <title :id="uid + '-title'">Motion trajectory glyph</title>
    <rect :width="image.viewBox[2]" :height="image.viewBox[3]" :fill="image.paint.background" />
    <rect v-if="showFrame && image.paint.border"
      :x="image.paint.border.bounds[0]" :y="image.paint.border.bounds[1]"
      :width="image.paint.border.bounds[2]" :height="image.paint.border.bounds[3]"
      :stroke="image.paint.border.stroke" :stroke-width="image.paint.border.width" fill="none" data-trajectory-frame />
    <path v-if="image.shaftPath" :d="image.shaftPath" :stroke="image.paint.stroke" :stroke-width="image.paint.strokeWidth"
      :stroke-linecap="image.paint.lineCap" stroke-linejoin="round" fill="none" data-trajectory-shaft />
    <path v-if="showHead && image.headPath" :d="image.headPath" :fill="image.paint.stroke" data-trajectory-head />
    <circle v-if="image.stationaryAt" :cx="image.stationaryAt[0]" :cy="image.stationaryAt[1]"
      :r="image.paint.strokeWidth / 2" :fill="image.paint.stroke" data-trajectory-stationary />
  </svg>
  <p v-if="error" role="alert" data-trajectory-error>{{ error }}</p>
  <p v-else-if="image?.state === 'unknown'" role="status">Trajectory samples unknown.</p>
  <p v-else-if="image?.state === 'empty'" role="status">No trajectory samples.</p>
</template>
