<script setup lang="ts">
import { computed, ref, useId, watchPostEffect } from 'vue';
import { axiAsterGeometry, type AxiAsterData } from './axi-aster';
import { axiAsterPublicationPixels } from './axi-aster-publication';

const props = defineProps<{data:AxiAsterData}>();
const uid = useId();
const canvas = ref<HTMLCanvasElement>();
const result = computed(() => {
  try {
    return {g: axiAsterGeometry(props.data), publication: axiAsterPublicationPixels(props.data), error: ''};
  } catch (error) {
    return {g:null, publication:null, error:error instanceof Error ? error.message : String(error)};
  }
});
watchPostEffect(() => {
  const pixels = result.value.publication;
  const context = canvas.value?.getContext('2d');
  if (!pixels || !context) return;
  const image = context.createImageData(pixels.width,pixels.height);
  image.data.set(pixels.pixels);
  context.putImageData(image,0,0);
});
</script>
<template><p v-if="result.error" role="status">{{result.error}}</p><canvas v-else-if="result.publication" ref="canvas" role="img" aria-label="AxiSketcher attribute star flower glyph" data-axi-publication :data-record-id="result.g!.recordId" :data-missing-count="result.g!.missingCount" :width="result.publication.width" :height="result.publication.height"/><svg v-else :viewBox="result.g!.viewBox.join(' ')" role="img" aria-label="AxiSketcher attribute star flower glyph" :data-record-id="result.g!.recordId" :data-missing-count="result.g!.missingCount"><title>{{result.g!.recordId}} · Attribute radius encoding</title><rect :x="result.g!.viewBox[0]" :y="result.g!.viewBox[1]" :width="result.g!.viewBox[2]" :height="result.g!.viewBox[3]" :fill="data.background"/><defs v-if="data.softness"><filter :id="uid+'soft'" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur :stdDeviation="data.softness"/></filter></defs><g :opacity="result.g!.opacity" :filter="data.softness?'url(#'+uid+'soft)':undefined" data-axi-body><circle :cx="data.center[0]" :cy="data.center[1]" :r="data.radius" fill="none" :stroke="data.outlineColor" :stroke-width="data.outlineWidth" data-axi-outline/><line v-for="(s,i) in result.g!.spokes" :key="'axis'+i" v-bind="s" :stroke="data.spokeColor" :stroke-width="data.spokeWidth" :data-axi-spoke="i"/><g v-for="s in result.g!.sectors" :key="s.key" :data-axi-sector="s.index" :data-field-key="s.key" :data-normalized="s.normalized===null?'unknown':s.normalized" :data-radius="s.radius===null?'unknown':s.radius"><path v-if="s.path" :d="s.path" :fill="s.color" data-axi-fill/><path v-if="s.missingArc" :d="s.missingArc" fill="none" :stroke="data.missingColor" stroke-width="2" stroke-dasharray="2 2" data-axi-missing/></g><circle :cx="data.center[0]" :cy="data.center[1]" :r="data.hole" :fill="data.hubColor" data-axi-hub/></g></svg></template>
