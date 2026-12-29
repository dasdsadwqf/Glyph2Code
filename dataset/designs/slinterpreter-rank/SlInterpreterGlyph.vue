<script setup lang="ts">
import { computed, shallowRef, useTemplateRef, watchPostEffect } from 'vue';
import { slInterpreterGeometry, type SlInterpreterInput } from './sl-interpreter';
import { slInterpreterPublicationProfile, slInterpreterRankPublication } from './sl-interpreter-rank-publication';

defineOptions({ inheritAttrs: false });
type Raster = NonNullable<ReturnType<typeof slInterpreterRankPublication>>;
const props = defineProps<{ data: SlInterpreterInput; publicationSourceKey?: string }>();
const snapshot = computed<{ glyph: ReturnType<typeof slInterpreterGeometry>; inputKind: SlInterpreterInput['inputKind'];
  raster: Raster | null; sourceKey?: string } | undefined>(previous => {
  try {
    return { glyph: slInterpreterGeometry(props.data), inputKind: props.data.inputKind,
      raster: slInterpreterRankPublication(props.data, props.publicationSourceKey), sourceKey: props.publicationSourceKey };
  } catch {
    return previous;
  }
});
const glyph = computed(() => snapshot.value?.glyph);
const canvas = useTemplateRef<HTMLCanvasElement>('canvas');
const painted = shallowRef<{ target: HTMLCanvasElement; raster: Raster }>();
const useCanvas = computed(() => painted.value?.target === canvas.value && painted.value?.raster === snapshot.value?.raster);
watchPostEffect(() => {
  const target = canvas.value;
  const raster = snapshot.value?.raster;
  if (!target || !raster) return;
  const context = target.getContext('2d', { alpha: false });
  if (!context) return;
  const image = context.createImageData(raster.width, raster.height);
  image.data.set(raster.rgba);
  context.putImageData(image, 0, 0);
  painted.value = { target, raster };
});
</script>

<template>
  <svg v-bind="useCanvas ? {} : $attrs" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="SLInterpreter data mark"
    :viewBox="`0 0 ${glyph?.frame.join(' ') ?? '260 260'}`" overflow="hidden"
    :style="useCanvas ? { display: 'none' } : undefined" :aria-hidden="useCanvas || undefined"
    :data-input-kind="snapshot?.inputKind" :data-slinterpreter-variant="glyph?.variant" :data-state="glyph?.state ?? 'invalid'">
    <rect width="100%" height="100%" fill="white" />
    <template v-if="glyph?.state === 'ready' && glyph.variant === 'rank'">
      <path :d="glyph.arc" :fill="glyph.sectorFill" :stroke="glyph.sectorRim?.stroke"
        :stroke-width="glyph.sectorRim?.width" data-slinterpreter-role="rank-sector" />
      <circle :cx="glyph.center[0]" :cy="glyph.center[1]" :r="glyph.nodeRadius" :fill="glyph.nodeFill"
        :stroke="glyph.rimStroke" :stroke-width="glyph.rimWidth" data-slinterpreter-role="rank-node"
        :data-status="glyph.status ?? 'unknown'" />
      <line :x1="glyph.leader.start.x" :y1="glyph.leader.start.y" :x2="glyph.leader.end.x" :y2="glyph.leader.end.y"
        :stroke="glyph.leaderStroke" :stroke-width="glyph.leaderWidth" data-slinterpreter-role="rank-terminal" />
    </template>
    <template v-else-if="glyph?.state === 'ready' && glyph.variant === 'radar'">
      <circle v-for="radius in glyph.rings" :key="radius" :cx="glyph.center[0]" :cy="glyph.center[1]"
        :r="radius" fill="none" :stroke="glyph.ringStroke" :stroke-width="glyph.ringWidth" data-slinterpreter-role="radar-guide" />
      <circle :cx="glyph.center[0]" :cy="glyph.center[1]" :r="glyph.focusRadius" :fill="glyph.focusFill"
        data-slinterpreter-role="radar-focus" />
      <circle v-for="(partner,index) in glyph.partners" :key="index" :cx="partner.center[0]" :cy="partner.center[1]"
        :r="partner.radius" :fill="partner.fill" :data-status="partner.status ?? 'unknown'" data-slinterpreter-role="radar-partner" />
      <g v-if="glyph.contextLabel" data-slinterpreter-role="panel-label">
        <circle :cx="glyph.contextLabel.center[0]" :cy="glyph.contextLabel.center[1]" :r="glyph.contextLabel.radius"
          fill="white" stroke="black" :stroke-width="glyph.contextLabel.strokeWidth" />
        <text :x="glyph.contextLabel.center[0]" :y="glyph.contextLabel.textBaseline" text-anchor="middle"
          font-family="Arial, sans-serif" font-weight="700" :font-size="glyph.contextLabel.fontSize">B</text>
      </g>
    </template>
    <text v-else x="50%" y="50%" text-anchor="middle" aria-label="Unknown input">?</text>
  </svg>
  <canvas v-if="snapshot?.raster" ref="canvas" v-bind="useCanvas ? $attrs : {}" :hidden="!useCanvas"
    :width="snapshot.raster.width" :height="snapshot.raster.height"
    :style="{ display: useCanvas ? 'block' : 'none', maxWidth: '100%', height: 'auto' }"
    role="img" aria-label="SLInterpreter source ranking indicator" data-input-kind="display-proxy" data-slinterpreter-variant="rank"
    :data-slinterpreter-publication="slInterpreterPublicationProfile" :data-slinterpreter-source-key="snapshot.sourceKey" />
</template>
