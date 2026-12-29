<script setup lang="ts">
import {ref, shallowRef, useId, watch} from 'vue';
import {eigenvalueWheelGeometry, type EigenvalueWheelGeometry, type EigenvalueWheelInput} from './eigenvalue-wheel';

const props = withDefaults(defineProps<{
  data: EigenvalueWheelInput;
  showWheel?: boolean;
  showSurface?: boolean;
}>(), {showWheel: true, showSurface: true});
const uid = useId();
const model = shallowRef<EigenvalueWheelGeometry>();
const error = ref('');

watch(() => props.data, input => {
  try {
    model.value = eigenvalueWheelGeometry(input);
    error.value = '';
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
}, {deep: true, immediate: true});
</script>

<template>
  <svg v-if="model" role="img" :viewBox="'0 0 ' + model.frame.join(' ')" overflow="hidden"
    :aria-labelledby="uid + '-title'" :data-input-kind="model.inputKind" :data-wheel-source="model.caseKey"
    :data-wheel-record="model.id" :data-wheel-state="model.state" :data-wheel-surface-state="model.surfaceState"
    :data-wheel-mode="model.mode ?? 'unknown'" :data-wheel-theta="model.thetaRadians ?? 'unknown'"
    :data-wheel-mean="model.mean ?? 'unknown'" :data-wheel-variance="model.variance ?? 'unknown'"
    :data-wheel-eigenvalues="model.eigenvalues?.join(' ') ?? 'unknown'" :data-wheel-observed-radius="model.wheel?.radius">
    <title :id="uid + '-title'">Eigenvalue wheel and tensor surface</title>
    <rect :width="model.frame[0]" :height="model.frame[1]" fill="#ffffff" />
    <g v-if="showWheel && model.wheel?.visibleInFrame" :stroke="model.wheel.color" fill="none" data-eigenvalue-wheel>
      <line :x1="model.wheel.axis[0]" :x2="model.wheel.axis[1]" :y1="model.wheel.center[1]" :y2="model.wheel.center[1]"
        :stroke-width="model.wheel.axisWidth" data-wheel-axis />
      <line :x1="model.wheel.zeroX" :x2="model.wheel.zeroX" :stroke-width="model.wheel.zeroWidth"
        :y1="model.wheel.center[1] - model.wheel.zeroHalfHeight" :y2="model.wheel.center[1] + model.wheel.zeroHalfHeight" data-wheel-zero />
      <circle :cx="model.wheel.center[0]" :cy="model.wheel.center[1]" :r="model.wheel.radius"
        :stroke-width="model.wheel.circleWidth" data-wheel-circle />
      <circle v-if="model.wheel.radius === 0" :cx="model.wheel.center[0]" :cy="model.wheel.center[1]"
        :r="model.wheel.dotRadius" :fill="model.wheel.color" stroke="none" data-wheel-isotropic />
      <g v-for="spoke in model.wheel.spokes" :key="spoke.index" :data-wheel-spoke="spoke.index + 1"
        :data-wheel-eigenvalue="spoke.eigenvalue ?? 'unknown'">
        <line :x1="model.wheel.center[0]" :y1="model.wheel.center[1]" :x2="spoke.end[0]" :y2="spoke.end[1]"
          :stroke-width="model.wheel.spokeWidth" />
        <line :x1="spoke.end[0]" :y1="model.wheel.center[1]" :x2="spoke.end[0]" :y2="spoke.end[1]"
          :stroke-width="model.wheel.axisWidth" :stroke-dasharray="model.wheel.dash.join(' ')" />
        <line :x1="spoke.end[0]" :x2="spoke.end[0]" :stroke-width="model.wheel.tickWidth"
          :y1="model.wheel.center[1] - model.wheel.tickHalfHeight" :y2="model.wheel.center[1] + model.wheel.tickHalfHeight" />
        <circle :cx="spoke.end[0]" :cy="spoke.end[1]" :r="model.wheel.dotRadius" :fill="model.wheel.color" stroke="none" />
      </g>
    </g>
    <g v-if="showSurface && model.faces.length" data-wheel-surface>
      <polygon v-for="(face, index) in model.faces" :key="index" :points="face.points" :fill="face.fill" />
      <polygon v-if="model.outline" :points="model.outline.points" :stroke="model.outline.color"
        :stroke-width="model.outline.width" stroke-linejoin="round" fill="none" data-wheel-outline />
    </g>
    <g v-if="model.annotations.length" fill="#000000" data-wheel-publication-context>
      <text v-for="mark in model.annotations" :key="mark.text" :x="mark.baseline[0]" :y="mark.baseline[1]"
        :font-family="mark.fontFamily + ', serif'" :font-size="mark.fontSize" :data-wheel-context-character="mark.text">{{ mark.text }}</text>
    </g>
  </svg>
  <p v-if="error" role="alert" data-wheel-error>{{ error }}</p>
  <p v-else-if="model?.state === 'unknown'" role="status">Unknown eigenvalues and moments.</p>
  <p v-else-if="showSurface && model?.surfaceState === 'unsupported-signed'" role="status">All three eigenvalues must be positive for this surface.</p>
</template>
