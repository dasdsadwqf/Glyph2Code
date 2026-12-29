<script setup lang="ts">
import {computed, ref, shallowRef, useId, watch} from 'vue';
import {vciTransitionGeometry, type VciTransitionGeometry, type VciTransitionInput} from './vci-transition';
import {sampleVciHatch} from './vci-hatch-publication';
import {vciPublicationBaseline, vciPublicationFontSize, vciPublicationNumber} from './vci-publication';

const props = withDefaults(defineProps<{
  data: VciTransitionInput;
  showHatch?: boolean;
  showAnnotations?: boolean;
  showBaseline?: boolean;
  autoExtent?: boolean;
}>(), {showHatch: true, showAnnotations: true, showBaseline: true});
const uid = useId();
const model = shallowRef<VciTransitionGeometry>();
const error = ref('');
const viewBox = computed(() => {
  const geometry = model.value;
  if (!geometry) return [0, 0, 0, 0];
  if (!props.autoExtent || geometry.inputKind !== 'record') return geometry.viewBox;
  const [x, y, width, height] = geometry.viewBox;
  const barTop = Math.min(y, ...geometry.bars.map(bar => bar.y - 1));
  const annotationTop = props.showAnnotations
    ? Math.min(y, ...geometry.annotations.map(mark => mark.baseline[1] - mark.fontSize)) : y;
  const top = Math.floor(Math.min(barTop, annotationTop));
  return [x, top, width, height + y - top];
});
const publication = computed(() => {
  const input = props.data;
  const geometry = model.value;
  if (input.inputKind !== 'display-proxy' || !input.publicationSampling || !geometry || !geometry.baseline) return;
  const [, , width, height] = geometry.viewBox;
  if (!Number.isInteger(width) || !Number.isInteger(height)) return;
  const annotations = geometry.annotations.map(mark =>
    mark.role === 'normal-distance' && mark.anchor === 'start' &&
    mark.fontSize === vciPublicationFontSize && /^~\d\.\d{2}$/.test(mark.text)
      ? vciPublicationNumber(mark.text, mark.baseline, width, height) : null);
  const hatches = new Map(geometry.bars.flatMap(({dimension, component, x, y, width: w, height: h}) => {
    const source = input.publicationHatches?.[dimension];
    if (!source || component >= 0) return [];
    const paths = new Map<string, string>();
    for (const {x: sx, y: sy, width: span, fill} of sampleVciHatch(source, [x, y, x + w, y + h], width, height)) {
      paths.set(fill, (paths.get(fill) ?? '') + `M${sx} ${sy}h${span}v1h-${span}z`);
    }
    return [[dimension, [...paths].map(([fill, path]) => ({fill, path}))] as const];
  }));
  return {annotations, baseline: vciPublicationBaseline(geometry.baseline, width, height), hatches};
});

watch(() => props.data, data => {
  try {
    model.value = vciTransitionGeometry(data);
    error.value = '';
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
}, {deep: true, immediate: true});
</script>

<template>
  <svg v-if="model" role="img" :viewBox="viewBox.join(' ')" overflow="hidden" :aria-labelledby="uid + '-title'"
    :data-input-kind="model.inputKind" :data-vci-state="model.state" :data-vci-cluster="model.clusterId ?? 'unknown'"
    :data-vci-interface-count="model.interfaceCount ?? 'unknown'"
    :data-vci-top-clipped="model.topClipped && (!props.autoExtent || model.inputKind !== 'record')"
    :data-vci-scientific-components="model.scientificSignedComponents?.join(' ') ?? 'unknown'"
    :data-vci-displayed-components="model.displayedSignedComponents?.join(' ') ?? 'unknown'"
    :data-vci-stack-magnitude="model.stackMagnitude ?? 'unknown'">
    <title :id="uid + '-title'">Main transition direction</title>
    <rect :x="viewBox[0]" :y="viewBox[1]" :width="viewBox[2]" :height="viewBox[3]" :fill="model.background" />
    <defs v-if="showHatch">
      <template v-for="segment in model.bars" :key="segment.dimension">
        <clipPath v-if="segment.hatchPath" :id="uid + '-' + segment.dimension">
          <rect :x="segment.x" :y="segment.y" :width="segment.width" :height="segment.height" />
        </clipPath>
      </template>
    </defs>
    <g v-for="segment in model.bars" :key="segment.dimension" :data-vci-dimension="segment.dimension"
      :data-vci-sign="segment.component < 0 ? 'negative' : 'positive'" :data-vci-component="segment.component">
      <g v-if="showHatch && publication?.hatches.has(segment.dimension)" data-vci-publication-hatch>
        <path v-for="sample in publication.hatches.get(segment.dimension)" :key="sample.fill"
          :fill="sample.fill" :d="sample.path" />
      </g>
      <template v-else>
        <rect :x="segment.x" :y="segment.y" :width="segment.width" :height="segment.height" :fill="segment.fill"
          data-vci-segment />
        <path v-if="showHatch && segment.hatchPath" :d="segment.hatchPath" :stroke="model.hatch.color"
          :stroke-width="model.hatch.lineWidth" :stroke-opacity="model.hatch.opacity"
          :clip-path="'url(#' + uid + '-' + segment.dimension + ')'" fill="none" data-vci-hatch />
      </template>
    </g>
    <g v-if="showBaseline && publication" fill="#000000" data-vci-baseline>
      <rect v-for="(sample, index) in publication.baseline" :key="index"
        :x="sample.x" :y="sample.y" :width="sample.width" height="1" :opacity="sample.opacity" />
    </g>
    <g v-else-if="showBaseline && model.baseline" stroke="#000000" :stroke-width="model.baseline.strokeWidth" data-vci-baseline>
      <line x1="0" :x2="model.viewBox[2]" :y1="model.baseline.y" :y2="model.baseline.y" />
      <line v-if="model.baseline.tickHeight" :x1="model.baseline.tickX" :x2="model.baseline.tickX"
        :y1="model.baseline.y" :y2="model.baseline.y + model.baseline.tickHeight" data-vci-cluster-tick />
    </g>
    <g v-if="showAnnotations" font-family="DejaVu Sans, Arial, sans-serif" fill="#000000">
      <template v-for="(mark, index) in model.annotations" :key="index">
        <g v-if="publication?.annotations[index]" :data-vci-annotation="mark.role" :aria-label="mark.text">
          <title>{{ mark.text }}</title>
          <rect v-for="(sample, ordinal) in publication.annotations[index]" :key="ordinal"
            :x="sample.x" :y="sample.y" :width="sample.width" height="1" :opacity="sample.opacity" />
        </g>
        <text v-else :x="mark.baseline[0]" :y="mark.baseline[1]"
          :font-size="mark.fontSize" :text-anchor="mark.anchor" :data-vci-annotation="mark.role">{{ mark.text }}</text>
      </template>
    </g>
  </svg>
  <p v-if="error" role="alert" data-vci-error>{{ error }}</p>
  <p v-else-if="model?.state === 'unknown'" role="status">Unknown transition component.</p>
</template>
