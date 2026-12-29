<script setup lang="ts">
import {ref, watchEffect} from 'vue';
import {trajectoryChoicePrintPixels, type TrajectoryChoicePrintProfile} from './trajectory-choice-print';

const props = withDefaults(defineProps<{profile: TrajectoryChoicePrintProfile; showHead?: boolean}>(),
  {showHead: true});
const canvas = ref<HTMLCanvasElement>();
const error = ref('');

watchEffect(() => {
  const element = canvas.value;
  if (!element) return;
  try {
    const {width, height, rgba} = trajectoryChoicePrintPixels(props.profile, props.showHead);
    element.width = width;
    element.height = height;
    const context = element.getContext('2d');
    if (!context) throw new Error('Cannot draw trajectory choice');
    const image = context.createImageData(width, height);
    image.data.set(rgba);
    context.putImageData(image, 0, 0);
    error.value = '';
  } catch (reason) {
    element.width = 0;
    element.height = 0;
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
});
</script>

<template>
  <canvas ref="canvas" v-show="!error" role="img" aria-label="Motion trajectory options"
    data-input-kind="display-proxy" data-trajectory-state="display-observed"
    data-trajectory-print data-trajectory-duration="unknown" data-trajectory-time-units="unknown"
    data-trajectory-space-units="unknown" data-trajectory-sample-count="unknown"
    :data-trajectory-source="profile.sourceKey" />
  <p v-if="error" role="alert" data-trajectory-error>{{ error }}</p>
</template>
