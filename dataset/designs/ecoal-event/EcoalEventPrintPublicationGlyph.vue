<script setup lang="ts">
import {computed, shallowRef, useTemplateRef, watchPostEffect} from 'vue';
import EcoalEventGlyph from './EcoalEventGlyph.vue';
import type {EcoalEventInput} from './ecoal-event.ts';
import {ecoalEventPrintPlan} from './ecoal-event-print-publication.ts';
import {sampleGlyphboardPrintRgb} from './glyphboard-print-publication.ts';

const props = defineProps<{data: EcoalEventInput; sourceKey: string}>();
const plan = computed(() => ecoalEventPrintPlan(props.data, props.sourceKey));
const canvas = useTemplateRef<HTMLCanvasElement>('canvas');
const vector = useTemplateRef<HTMLDivElement>('vector');
const latest = shallowRef<{data: EcoalEventInput; target: HTMLCanvasElement; error: string}>();
const current = computed(() => latest.value?.data === props.data && latest.value?.target === canvas.value
  ? latest.value : null);
const ready = computed(() => current.value?.error === '');

watchPostEffect(onCleanup => {
  const target = canvas.value;
  const sampling = plan.value;
  const data = props.data;
  const svg = vector.value?.querySelector('svg')?.cloneNode(true) as SVGSVGElement | undefined;
  if (!target || !sampling || !svg) return;
  let cancelled = false;
  onCleanup(() => { cancelled = true; });
  const [width, height] = sampling.nativeSize;
  svg.setAttribute('width', String(width));
  svg.setAttribute('height', String(height));
  svg.setAttribute('preserveAspectRatio', 'none');
  svg.setAttribute('viewBox', sampling.nativeViewBox.join(' '));
  const uri = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(svg)], {type: 'image/svg+xml'}));
  const image = new Image();
  image.src = uri;
  void image.decode().then(() => {
    if (cancelled) return;
    const native = document.createElement('canvas');
    native.width = width;
    native.height = height;
    const source = native.getContext('2d', {alpha: false});
    const output = target.getContext('2d', {alpha: false});
    if (!source || !output) throw new Error('Cannot create ECoalVis source sampling canvas.');
    source.fillStyle = 'white';
    source.fillRect(0, 0, width, height);
    source.drawImage(image, 0, 0);
    const rgba = output.createImageData(...sampling.frameSize);
    rgba.data.set(sampleGlyphboardPrintRgb(sampling, source.getImageData(0, 0, width, height).data));
    output.putImageData(rgba, 0, 0);
    latest.value = {data, target, error: ''};
  }).catch(error => {
    if (!cancelled) latest.value = {data, target, error: error instanceof Error ? error.message : String(error)};
  }).finally(() => URL.revokeObjectURL(uri));
});
</script>

<template>
  <div ref="vector" :hidden="ready" :aria-hidden="ready">
    <EcoalEventGlyph :data="data" />
  </div>
  <canvas v-if="plan" ref="canvas" :hidden="!ready" :width="plan.frameSize[0]" :height="plan.frameSize[1]"
    role="img" aria-label="ECoalVis sensor event" data-ecoal-event-print="native-xobject-rgba-v1"
    data-input-kind="display-proxy" />
  <p v-if="current?.error" role="status">{{current.error}}</p>
</template>

<style scoped>
div:not([hidden]) { display: contents; }
div[hidden], canvas[hidden] { display: none !important; }
</style>
