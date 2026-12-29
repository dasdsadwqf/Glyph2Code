<script setup lang="ts">
import {computed, shallowRef, useTemplateRef, watchPostEffect} from 'vue';
import {cohortBiasGeometry, type CohortBiasInput} from './cohort-bias-glyph';
import {
  paintCadencePublication, sampleCadencePublication, type CadencePublicationSampling,
} from './cadence-cohort-sampling';

defineOptions({inheritAttrs: false});
const props = withDefaults(defineProps<{
  data: CohortBiasInput;
  showDisk?: boolean;
  showOutline?: boolean;
  publicationSampling?: CadencePublicationSampling;
}>(), {showDisk: true, showOutline: true});
const result = computed(() => {
  try {
    return {mark: cohortBiasGeometry(props.data), error: ''};
  } catch (error) {
    return {mark: null, error: error instanceof Error ? error.message : String(error)};
  }
});
const mark = computed(() => result.value.mark);
const strokeSvg = useTemplateRef<SVGSVGElement>('strokeSvg');
const sampledCanvas = useTemplateRef<HTMLCanvasElement>('sampledCanvas');
type Pixels = ReturnType<typeof sampleCadencePublication>;
const publication = computed<{image: Pixels | null; error: string}>(() => {
  const shape = mark.value;
  if (shape?.inputKind !== 'display-proxy' || props.publicationSampling === undefined) {
    return {image: null, error: ''};
  }
  try {
    return {image: sampleCadencePublication(shape, props.publicationSampling, {
      showDisk: props.showDisk, showOutline: props.showOutline,
    }), error: ''};
  } catch (error) {
    return {image: null, error: error instanceof Error ? error.message : String(error)};
  }
});
const rendered = shallowRef<{image: Pixels; painted: boolean; error: string}>();
const currentPaint = computed(() => rendered.value?.image === publication.value.image ? rendered.value : undefined);
const sampleVisible = computed(() => currentPaint.value?.painted === true);
const samplingError = computed(() => publication.value.error || currentPaint.value?.error || '');

watchPostEffect(() => {
  const image = publication.value.image;
  const canvas = sampledCanvas.value;
  if (!image || !canvas) return;
  try {
    paintCadencePublication(canvas, image);
    rendered.value = {image, painted: true, error: ''};
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    rendered.value = {image, painted: false, error: message || 'Cadence source sampling failed.'};
  }
});

function exportVectorSvg() {
  const svg = strokeSvg.value?.cloneNode(true) as SVGSVGElement | undefined;
  if (svg?.hasAttribute('data-cohort-bias-vector-export')) {
    svg.removeAttribute('hidden');
    svg.removeAttribute('aria-hidden');
    svg.removeAttribute('style');
    svg.removeAttribute('data-cohort-bias-vector-export');
  }
  return svg ?? null;
}
defineExpose({exportVectorSvg});
</script>

<template>
  <svg v-if="mark" ref="strokeSvg" role="img" aria-label="Cohort selection bias glyph" overflow="hidden" :viewBox="'0 0 ' + mark.frame.join(' ')"
    :data-input-kind="mark.inputKind" :data-cohort-bias-state="mark.state"
    :data-cohort-size="mark.cohortSize ?? 'unknown'" :data-cohort-distance="mark.aggregateDistance ?? 'unknown'"
    v-bind="sampleVisible
      ? {hidden: true, style: 'display: none !important', 'aria-hidden': 'true', 'data-cohort-bias-vector-export': ''}
      : $attrs">
    <rect :width="mark.frame[0]" :height="mark.frame[1]" fill="#ffffff"/>
    <circle v-if="showDisk && mark.diskRadius !== null && mark.diskRadius > 0" :cx="mark.center[0]" :cy="mark.center[1]"
      :r="mark.diskRadius" :fill="mark.diskColor" data-cohort-bias-disk/>
    <circle v-if="showOutline" :cx="mark.outline.center[0]" :cy="mark.outline.center[1]" :r="mark.outline.radius"
      fill="none" :stroke="mark.outline.color" :stroke-width="mark.outline.width" data-cohort-bias-outline/>
  </svg>
  <p v-else role="alert" data-cohort-bias-error v-bind="$attrs">{{ result.error }}</p>
  <canvas v-if="publication.image && mark" ref="sampledCanvas"
    v-bind="sampleVisible ? $attrs : {style: 'display: none !important', 'aria-hidden': 'true'}"
    :width="publication.image.width" :height="publication.image.height" :hidden="!sampleVisible"
    role="img" aria-label="Cohort selection bias glyph" data-cohort-bias-sampled
    :data-input-kind="mark.inputKind" :data-cohort-bias-state="mark.state"
    :data-cohort-size="mark.cohortSize ?? 'unknown'" :data-cohort-distance="mark.aggregateDistance ?? 'unknown'"/>
  <p v-if="samplingError" role="status" data-cohort-bias-sampling-error>{{ samplingError }}</p>
</template>
