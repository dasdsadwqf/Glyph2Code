<script setup lang="ts">
import { computed } from 'vue';
import { obTrackerFrameScene, passingSectorPath, type ObTrackerInput } from './obtracker-frame';
import { obTrackerBlueOutlinePublication, type ObTrackerBlueOutlineSource } from './obtracker-blue-outline-publication';

const props = defineProps<{ data: ObTrackerInput; publicationSource?: ObTrackerBlueOutlineSource }>();
const publicationOutline = computed(() => obTrackerBlueOutlinePublication(props.data, props.publicationSource));
const result = computed(() => {
  try {
    return { scene: obTrackerFrameScene(props.data), error: '' };
  } catch (error) {
    return { scene: null, error: error instanceof Error ? error.message : String(error) };
  }
});
</script>

<template>
  <p v-if="!result.scene" role="status">{{ result.error }}</p>
  <svg v-else :viewBox="`0 0 ${result.scene.frame.join(' ')}`" role="img" overflow="hidden"
    aria-label="OBTracker off-ball movement keyframe glyph" :data-input-kind="data.inputKind" xmlns="http://www.w3.org/2000/svg">
    <g :transform="result.scene.transform || undefined">
      <template v-for="(mark, index) of result.scene.marks" :key="index">
        <rect v-if="mark.kind === 'rect'" :x="mark.at[0]" :y="mark.at[1]" :width="mark.width" :height="mark.height"
          :rx="mark.corner" :fill="mark.fill ?? 'none'" :stroke="mark.stroke" :stroke-width="mark.strokeWidth"
          :data-obtracker-role="mark.role" />
        <circle v-else-if="mark.kind === 'circle'" :cx="mark.at[0]" :cy="mark.at[1]" :r="mark.radius"
          :fill="mark.fill ?? 'none'" :stroke="mark.stroke" :stroke-width="mark.strokeWidth" :data-obtracker-role="mark.role" />
        <path v-else-if="mark.kind === 'sector'" :d="passingSectorPath(mark)" :fill="mark.fill" :data-obtracker-role="mark.role" />
        <line v-else-if="mark.kind === 'line'" :x1="mark.from[0]" :y1="mark.from[1]" :x2="mark.to[0]" :y2="mark.to[1]"
          :stroke="mark.stroke" :stroke-width="mark.strokeWidth" :stroke-dasharray="mark.dash?.join(' ')"
          :data-obtracker-role="mark.role" />
        <polygon v-else-if="mark.kind === 'polygon'" :points="mark.points.map(point => point.join(',')).join(' ')"
          :fill="mark.fill ?? 'none'" :data-obtracker-role="mark.role" />
        <polyline v-else :points="mark.points.map(point => point.join(',')).join(' ')" fill="none" :stroke="mark.stroke"
          :stroke-width="mark.strokeWidth" stroke-linejoin="round" :data-obtracker-role="mark.role" />
      </template>
    </g>
    <g v-if="publicationOutline" shape-rendering="crispEdges" data-obtracker-blue-outline-publication>
      <rect v-for="(rect, index) of publicationOutline" :key="index" v-bind="rect" />
    </g>
  </svg>
</template>
