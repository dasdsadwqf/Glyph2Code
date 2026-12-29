<script setup lang="ts">
import { computed, ref, useId, watchPostEffect } from 'vue';
import { serendipGeometry, type SerendipData } from './serendip';
import { serendipPublicationPixels } from './serendip-publication-sampling';

const props = defineProps<{ data: SerendipData }>();
const filterId = 'serendip-' + useId();
const canvas = ref<HTMLCanvasElement>();
const result = computed(() => {
  try {
    return { g: serendipGeometry(props.data), publication: serendipPublicationPixels(props.data), error: '' };
  } catch (error) {
    return { g: null, publication: null, error: error instanceof Error ? error.message : String(error) };
  }
});
watchPostEffect(() => {
  const raster = result.value.publication;
  if (!raster || !canvas.value) return;
  const context = canvas.value.getContext('2d');
  if (!context) return;
  const image = context.createImageData(raster.width, raster.height);
  image.data.set(raster.pixels);
  context.putImageData(image, 0, 0);
});
</script>
<template><p v-if="result.error" role="status">{{result.error}}</p><canvas v-else-if="result.publication" ref="canvas" :width="result.publication.width" :height="result.publication.height" role="img" aria-label="Serendip topic statistics circle glyph" data-serendip-publication data-summary-status="display-estimate" data-sample-count="unknown" data-mean-proportion="unknown" :data-mean-radius="result.g!.meanRadius"/><svg v-else :viewBox="result.g!.viewBox.join(' ')" role="img" aria-label="Serendip topic statistics circle glyph" :data-summary-status="result.g!.status" :data-sample-count="result.g!.sampleCount??'unknown'" :data-mean-proportion="result.g!.statistics?.mean??'unknown'" :data-mean-radius="result.g!.meanRadius??'unknown'"><title>{{result.g!.groupId}} · {{result.g!.topicId}} · {{result.g!.status}}</title><g v-if="data.grid" :stroke="data.grid.color" :stroke-width="data.grid.width" :opacity="data.grid.opacity" data-serendip-grid><line :x1="data.grid.xRange[0]" :x2="data.grid.xRange[1]" :y1="data.grid.y" :y2="data.grid.y"/><line :y1="data.grid.yRange[0]" :y2="data.grid.yRange[1]" :x1="data.grid.x" :x2="data.grid.x"/></g><defs v-if="data.softness"><filter :id="filterId" filterUnits="userSpaceOnUse" :x="result.g!.viewBox[0]" :y="result.g!.viewBox[1]" :width="result.g!.viewBox[2]" :height="result.g!.viewBox[3]" color-interpolation-filters="sRGB"><feGaussianBlur :stdDeviation="data.softness"/></filter></defs><g :opacity="data.opacity" :filter="data.softness?`url(#${filterId})`:undefined"><circle v-if="result.g!.meanRadius!==null" :cx="data.center[0]" :cy="data.center[1]" :r="result.g!.meanRadius" :fill="data.fillColor" :fill-opacity="data.fillOpacity" :stroke="data.meanColor" :stroke-width="data.meanWidth" data-serendip-mean/><circle v-for="(r,i) in result.g!.rings" :key="i" :cx="data.center[0]" :cy="data.center[1]" :r="r.radius" fill="none" :stroke="r.color" :stroke-width="r.width" :data-serendip-ring="i" :data-quartile-role="r.role" :data-quartile-value="r.value??'unknown'"/><circle v-if="result.g!.zeroMark" :cx="data.center[0]" :cy="data.center[1]" :r="result.g!.zeroMark.radius" :fill="data.fillColor" :stroke="data.meanColor" stroke-width=".5" data-observed-zero/><circle v-if="result.g!.stateMark" :cx="data.center[0]" :cy="data.center[1]" :r="result.g!.stateMark.radius" fill="none" :stroke="data.stateColor" :stroke-width="result.g!.stateMark.width" :stroke-dasharray="result.g!.stateMark.dashed?'2 2':undefined" data-no-samples/></g></svg></template>
