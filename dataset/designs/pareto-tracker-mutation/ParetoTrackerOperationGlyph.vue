<script setup lang="ts">
import { computed, useId } from 'vue';
import { paretoTrackerOperationGeometry, type ParetoTrackerOperationData } from './pareto-tracker-operation';

const props = defineProps<{ data: ParetoTrackerOperationData }>();
const id = `pareto-op-${useId()}`;
type Snapshot = {
  shape: ReturnType<typeof paretoTrackerOperationGeometry> | null;
  inputKind: ParetoTrackerOperationData['inputKind'];
  error: string;
};
const result = computed<Snapshot>(previous => {
  try {
    return { shape: paretoTrackerOperationGeometry(props.data), inputKind: props.data.inputKind, error: '' };
  } catch (error) {
    return {
      shape: previous?.shape ?? null,
      inputKind: previous?.inputKind ?? props.data.inputKind,
      error: error instanceof Error ? error.message : String(error),
    };
  }
});
const shape = computed(() => result.value.shape);
const transform = computed(() => {
  const affine = shape.value?.transform;
  return affine ? `matrix(${affine[0]} 0 0 ${affine[1]} ${affine[2]} ${affine[3]})` : undefined;
});
const endpoint = computed(() => shape.value?.markers.slice(0, 2).map(mark => mark.center));
const dash = (a: number, b: number) => `${a} ${b}`;
</script>

<template>
  <svg v-if="shape && endpoint" :key="result.inputKind" :viewBox="`0 0 ${shape.frame.join(' ')}`"
    role="img" aria-label="ParetoTracker evolutionary operation glyph" :data-input-kind="result.inputKind"
    :data-operation="shape.kind">
    <defs>
      <clipPath :id="`${id}-plate`">
        <rect :x="shape.plate.box[0]" :y="shape.plate.box[1]" :width="shape.plate.box[2]"
          :height="shape.plate.box[3]" :rx="shape.plate.radius" />
      </clipPath>
      <linearGradient v-if="shape.link.gradientTo" :id="`${id}-link`" gradientUnits="userSpaceOnUse"
        :x1="endpoint[0]?.[0]" :y1="endpoint[0]?.[1]" :x2="endpoint[1]?.[0]" :y2="endpoint[1]?.[1]">
        <stop offset="0" :stop-color="shape.link.stroke" />
        <stop offset="1" :stop-color="shape.link.gradientTo" />
      </linearGradient>
      <template v-for="(marker, i) in shape.markers" :key="i">
        <radialGradient v-if="marker.halo" :id="`${id}-halo-${i}`">
          <stop offset="0" :stop-color="marker.halo.color" :stop-opacity="marker.halo.opacity" />
          <stop offset=".45" :stop-color="marker.halo.color"
            :stop-opacity="marker.halo.opacity * (1 - .53 * marker.halo.softness)" />
          <stop offset=".75" :stop-color="marker.halo.color"
            :stop-opacity="marker.halo.opacity * (1 - .84 * marker.halo.softness)" />
          <stop offset="1" :stop-color="marker.halo.color"
            :stop-opacity="marker.halo.opacity * (1 - marker.halo.softness)" />
        </radialGradient>
      </template>
    </defs>
    <rect :width="shape.frame[0]" :height="shape.frame[1]" :fill="shape.background" />
    <g :transform="transform">
      <g :clip-path="`url(#${id}-plate)`">
        <rect :x="shape.plate.box[0]" :y="shape.plate.box[1]" :width="shape.plate.box[2]"
          :height="shape.plate.box[3]" :fill="shape.plate.fill" data-pareto-plate />
        <rect v-for="(panel, i) in shape.panels" :key="i" :x="panel.box[0]" :y="panel.box[1]"
          :width="panel.box[2]" :height="panel.box[3]" :fill="panel.fill" />
        <line v-for="(line, i) in shape.dividers" :key="i" :x1="line.from[0]" :y1="line.from[1]"
          :x2="line.to[0]" :y2="line.to[1]" :stroke="line.stroke" :stroke-width="line.strokeWidth" />
        <rect v-for="(bar, i) in shape.bars" :key="i" :x="bar.box[0]" :y="bar.box[1]"
          :width="bar.box[2]" :height="bar.box[3]" :fill="bar.fill" :stroke="bar.stroke"
          :stroke-width="bar.strokeWidth" :data-pareto-change="i" />
        <line :x1="endpoint[0]?.[0]" :y1="endpoint[0]?.[1]" :x2="endpoint[1]?.[0]" :y2="endpoint[1]?.[1]"
          :stroke="shape.link.gradientTo ? `url(#${id}-link)` : shape.link.stroke"
          :stroke-width="shape.link.strokeWidth" data-pareto-link />
        <template v-for="(marker, i) in shape.markers" :key="i">
          <circle v-if="marker.halo" :cx="marker.center[0]" :cy="marker.center[1]" :r="marker.halo.radius"
            :fill="`url(#${id}-halo-${i})`" data-pareto-perturbation />
          <circle v-if="marker.ring" :cx="marker.center[0]" :cy="marker.center[1]" :r="marker.ring.radius"
            fill="none" :stroke="marker.ring.stroke" :stroke-width="marker.ring.strokeWidth"
            :stroke-dasharray="dash(marker.ring.dash, marker.ring.gap)" data-pareto-quality />
          <circle :cx="marker.center[0]" :cy="marker.center[1]" :r="marker.radius" :fill="marker.fill"
            :stroke="marker.stroke" :stroke-width="marker.strokeWidth" :data-pareto-role="marker.role" />
        </template>
        <text v-for="(label, i) in shape.ids" :key="i" :x="label.position[0]" :y="label.position[1]"
          :font-size="label.size" :fill="label.fill" :text-anchor="label.anchor"
          :font-weight="label.weight" font-family="Arial, sans-serif" data-pareto-id>{{ label.text }}</text>
      </g>
      <rect :x="shape.plate.box[0]" :y="shape.plate.box[1]" :width="shape.plate.box[2]"
        :height="shape.plate.box[3]" :rx="shape.plate.radius" fill="none"
        :stroke="shape.plate.stroke" :stroke-width="shape.plate.strokeWidth" />
      <g v-for="(leader, i) in shape.leaders" :key="i" data-pareto-source-leader>
        <line :x1="leader.from[0]" :y1="leader.from[1]" :x2="leader.to[0]" :y2="leader.to[1]"
          :stroke="leader.stroke" :stroke-width="leader.strokeWidth" />
        <polygon :points="leader.tip.map(point => point.join(',')).join(' ')" :fill="leader.stroke" />
      </g>
      <text v-for="(label, i) in shape.labels" :key="i" :x="label.position[0]" :y="label.position[1]"
        :font-size="label.size" :fill="label.fill" :text-anchor="label.anchor"
        :font-weight="label.weight" font-family="Century Gothic, Arial, sans-serif"
        data-pareto-source-annotation>{{ label.text }}</text>
    </g>
  </svg>
  <p v-if="result.error" role="status">{{ result.error }}</p>
</template>
