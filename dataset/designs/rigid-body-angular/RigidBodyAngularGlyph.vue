<script setup lang="ts">
import {computed, ref, shallowRef, useId, watch} from 'vue';
import {
  rigidBodyAngularGeometry, rigidBodyAngularViewport,
  type RigidBodyAngularGeometry, type RigidBodyAngularInput,
} from './rigid-body-angular';

const props = withDefaults(defineProps<{
  data: RigidBodyAngularInput;
  showAnnotations?: boolean;
  showOutline?: boolean;
  fitViewport?: boolean;
}>(), {showAnnotations: true, showOutline: true});

const uid = useId();
const model = shallowRef<RigidBodyAngularGeometry>();
const error = ref('');
const viewport = computed(() => model.value &&
  (props.fitViewport ? rigidBodyAngularViewport(model.value) : model.value.viewBox));

watch(() => props.data, data => {
  try {
    model.value = rigidBodyAngularGeometry(data);
    error.value = '';
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
}, {deep: true, immediate: true});
</script>

<template>
  <svg v-if="model && viewport" role="img" :viewBox="viewport.join(' ')" :aria-labelledby="uid + '-title'"
    :data-input-kind="model.inputKind" :data-rigid-angular-variant="model.variant" :data-rigid-angular-state="model.state"
    :data-rigid-angular-quantity="model.quantity ?? 'unknown'" :data-rigid-angular-units="model.units ?? 'unknown'"
    :data-rigid-angular-axis="model.axis?.join(' ') ?? 'unknown'" :data-rigid-angular-magnitude="model.magnitude ?? 'unknown'"
    :data-rigid-angular-sense="model.sense ?? 'unknown'" :data-rigid-angular-sweep="model.signedSweepDegrees ?? 'unknown'"
    :data-rigid-angular-twist="model.signedTwistDegrees ?? 'unknown'" :data-rigid-angular-height="model.encodedHeight ?? 'unknown'"
    :data-rigid-angular-clamped="model.clamped">
    <title :id="uid + '-title'">Rigid body angular property glyph</title>
    <rect :x="viewport[0] || undefined" :y="viewport[1] || undefined"
      :width="viewport[2]" :height="viewport[3]" :fill="model.paint.background" />
    <template v-for="(mark, index) in model.marks" :key="index">
      <path v-if="showOutline || mark.role !== 'spiral-rim' && mark.role !== 'cone-outline'"
        :data-rigid-angular-role="mark.role" :d="mark.d" :opacity="mark.opacity"
        :fill="mark.role === 'sector-fan' ? model.paint.stroke : 'none'"
        :stroke="mark.role === 'sector-fan' ? 'none' : model.paint.stroke"
        :stroke-width="mark.role === 'spiral-rim' || mark.role === 'cone-outline' ? model.paint.outlineWidth : model.paint.wireWidth"
        stroke-linecap="butt" stroke-linejoin="round" />
    </template>
    <g v-if="showAnnotations" data-rigid-angular-annotations font-family="Helvetica, Arial, sans-serif">
      <template v-for="(annotation, index) in model.annotations" :key="index">
        <text v-if="annotation.kind === 'text'" :x="annotation.baseline[0]" :y="annotation.baseline[1]"
          :font-size="annotation.fontSize" :fill="model.paint.stroke" data-rigid-angular-annotation="text"
          :transform="'rotate(' + annotation.rotationDeg + ' ' + annotation.baseline.join(' ') + ')'">{{ annotation.text }}</text>
        <g v-else :data-rigid-angular-annotation="annotation.kind">
          <path :d="annotation.d" :stroke="model.paint.stroke" :stroke-width="model.paint.guideWidth" fill="none" />
          <path v-if="annotation.heads" :d="annotation.heads" :fill="model.paint.stroke" />
        </g>
      </template>
    </g>
  </svg>
  <p v-if="error" role="alert" data-rigid-angular-error>{{ error }}</p>
  <p v-else-if="model?.state === 'unknown'" role="status">Unknown angular attribute reading or axis direction.</p>
  <p v-else-if="model?.state === 'zero'" role="status">Angular attribute reading is zero.</p>
</template>
