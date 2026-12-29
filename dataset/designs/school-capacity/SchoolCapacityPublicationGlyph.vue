<script setup lang="ts">
import {ref, watchEffect} from 'vue';
import {renderSchoolCapacityPublication, type SchoolCapacityPublicationProfile,
  type SchoolCapacityPublicationRole} from './school-capacity-publication';

const props = withDefaults(defineProps<{profile: SchoolCapacityPublicationProfile; onlyRole?: SchoolCapacityPublicationRole}>(),
  {onlyRole: 'body'});
const canvas = ref<HTMLCanvasElement>();
const error = ref('');

watchEffect(() => {
  const element = canvas.value;
  if (!element) return;
  try {
    const {width, height, rgba} = renderSchoolCapacityPublication(props.profile, props.onlyRole);
    element.width = width;
    element.height = height;
    const context = element.getContext('2d');
    if (!context) throw new Error('Cannot draw school capacity');
    const image = context.createImageData(width, height);
    image.data.set(rgba);
    context.putImageData(image, 0, 0);
    error.value = '';
  } catch (reason) {
    element.width = element.height = 0;
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
});
</script>

<template>
  <canvas ref="canvas" v-show="!error" role="img" aria-label="School capacity glyph" data-school-capacity-publication
    data-school-mode="display-proxy" data-occupied="1" data-overflow="true"
    :data-school-id="profile.schoolId" :data-school-source="profile.sourceKey" />
  <p v-if="error" role="status" data-school-publication-error>{{ error }}</p>
</template>

<style scoped>
canvas { display: block; width: 100%; height: auto; }
</style>
