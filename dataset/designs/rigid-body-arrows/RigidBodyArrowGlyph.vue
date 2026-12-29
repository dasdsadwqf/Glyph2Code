<script setup lang="ts">
import { computed, ref, shallowRef, watch } from 'vue';
import { rigidBodyArrowGeometry, rigidBodyArrowViewport, type RigidBodyArrowGeometry, type RigidBodyArrowInput } from './rigid-body-arrow';

const props = defineProps<{ data: RigidBodyArrowInput; fitViewport?: boolean }>();
const model = shallowRef<RigidBodyArrowGeometry | null>(null);
const error = ref('');
const viewport = computed(() => {
  const arrow = model.value;
  return !arrow ? [0,0,0,0] : props.fitViewport ? rigidBodyArrowViewport(arrow) : arrow.viewBox;
});

watch(() => props.data,data => {
  try {
    model.value = rigidBodyArrowGeometry(data);
    error.value = '';
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
}, { deep:true, immediate:true });
</script>

<template>
  <svg v-if="model" :viewBox="viewport.join(' ')" xmlns="http://www.w3.org/2000/svg"
    role="img" aria-label="Rigid body vector arrow glyph" overflow="hidden"
    :data-input-kind="model.inputKind" :data-source-key="model.sourceKey" :data-arrow-style="model.variant"
    :data-vector-state="model.state" :data-vector-magnitude="model.magnitude" :data-apparent-length="model.apparentLength">
    <rect :x="viewport[0]" :y="viewport[1]" :width="viewport[2]" :height="viewport[3]" fill="white" data-rigid-body-background />
    <g :stroke="model.paint.stroke" :stroke-width="model.paint.strokeWidth" fill="none">
      <path v-for="mark in model.marks" :key="mark.id" :d="mark.d" :stroke-dasharray="mark.dash"
        :data-rigid-body-part="mark.role" :data-hidden-edge="mark.hidden" />
      <circle v-if="model.state === 'zero'" :cx="model.tail[0]" :cy="model.tail[1]" r="2.5" data-rigid-body-zero />
    </g>
    <text v-if="model.state === 'unknown'" :x="model.tail[0]" :y="model.tail[1]"
      font-size="12" text-anchor="middle" data-rigid-body-unknown>?</text>
  </svg>
  <p v-if="error" role="status" data-rigid-body-error>{{ error }}</p>
</template>
