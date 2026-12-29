<script setup lang="ts">
import { computed, useId } from 'vue';
import { viscasLocationGeometry, type VisCasLocationData } from './viscas-location';

const props = defineProps<{ data: VisCasLocationData }>();
const id = `viscas-location-${useId()}`;
const result = computed(() => {
  try {
    return { model: viscasLocationGeometry(props.data), error: '' };
  } catch (error) {
    return { model: null, error: error instanceof Error ? error.message : 'Invalid location event glyph input' };
  }
});
const model = computed(() => result.value.model);
const unknownCoreRadius = computed(() => props.data.ringInnerRadius * 0.32);
const numberAttribute = (value: number | null) => value ?? 'unknown';
</script>

<template>
  <svg
    v-if="model" :viewBox="model.viewBox.join(' ')" role="img" aria-label="VisCas location event glyph"
    :data-input-kind="data.inputKind" :data-total-events="numberAttribute(model.totalEvents)"
    :data-core-radius="numberAttribute(model.coreRadius)" :data-core-opacity="numberAttribute(model.coreOpacity)"
  >
    <defs>
      <filter
        v-if="data.softness > 0" :id="`${id}-softness`" filterUnits="userSpaceOnUse"
        :x="model.viewBox[0]" :y="model.viewBox[1]" :width="model.viewBox[2]" :height="model.viewBox[3]"
      >
        <feGaussianBlur :stdDeviation="data.softness" />
      </filter>
      <pattern :id="`${id}-unknown`" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="4" :stroke="data.strokeColor" stroke-width="1" stroke-opacity="0.65" />
      </pattern>
    </defs>

    <rect :x="model.viewBox[0]" :y="model.viewBox[1]" :width="model.viewBox[2]" :height="model.viewBox[3]" :fill="data.background" />
    <g :filter="data.softness > 0 ? `url(#${id}-softness)` : undefined">
      <path
        v-for="bin in model.bins" :key="bin.label" :d="bin.path"
        :fill="bin.opacity === null ? `url(#${id}-unknown)` : data.locationColor"
        :fill-opacity="bin.opacity ?? 1" :data-bin-label="bin.label"
        :data-bin-count="numberAttribute(bin.count)" :data-bin-opacity="numberAttribute(bin.opacity)"
      >
        <title>{{ bin.label }}{{ data.inputKind === 'record' ? ` · ${bin.count ?? 'Unknown'}` : '' }}</title>
      </path>
      <g v-if="data.strokeWidth > 0" fill="none" :stroke="data.strokeColor" :stroke-width="data.strokeWidth">
        <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.ringOuterRadius" />
        <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.ringInnerRadius" />
      </g>
      <g v-if="data.separationWidth > 0" :stroke="data.separationColor" :stroke-width="data.separationWidth">
        <line
          v-for="(divider, index) in model.dividers" :key="index"
          :x1="divider.inner.x" :y1="divider.inner.y" :x2="divider.outer.x" :y2="divider.outer.y"
        />
      </g>
      <circle
        v-if="model.coreRadius !== null && model.coreRadius > 0"
        :cx="data.center[0]" :cy="data.center[1]" :r="model.coreRadius"
        :fill="data.locationColor" :fill-opacity="model.coreOpacity ?? 0"
      >
        <title>{{ model.totalEvents ?? 'Unknown event total' }}</title>
      </circle>
    </g>
    <g v-if="model.coreRadius === null" data-core-state="unknown">
      <title>Unknown event total</title>
      <circle
        :cx="data.center[0]" :cy="data.center[1]" :r="unknownCoreRadius"
        fill="none" :stroke="data.strokeColor" :stroke-width="unknownCoreRadius / 7"
        :stroke-dasharray="`${unknownCoreRadius / 3} ${unknownCoreRadius / 4}`"
      />
      <text
        :x="data.center[0]" :y="data.center[1]" dy=".35em" :font-size="unknownCoreRadius * 1.4"
        text-anchor="middle" font-family="sans-serif" :fill="data.strokeColor"
      >?</text>
    </g>
  </svg>
  <p v-else role="status">{{ result.error }}</p>
</template>
