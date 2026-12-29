<script setup lang="ts">
import { computed } from 'vue';
import { liveRetroScene, sectorPath, type LiveRetroInput } from './live-retro-segment';
import { liveRetroBadgeOutlinePublication, type LiveRetroBadgeOutlineSource } from './liveretro-badge-outline-publication';

const props = defineProps<{ data: LiveRetroInput; publicationSource?: LiveRetroBadgeOutlineSource }>();
const publicationOutline = computed(() => liveRetroBadgeOutlinePublication(props.data, props.publicationSource));
const outcome = computed(() => {
  try {
    return { scene: liveRetroScene(props.data), error: '' };
  } catch (error) {
    return { scene: null, error: error instanceof Error ? error.message : String(error) };
  }
});
</script>

<template>
  <p v-if="!outcome.scene" role="status">{{ outcome.error }}</p>
  <svg v-else :viewBox="`0 0 ${outcome.scene.frame.join(' ')}`" role="img"
    :aria-label="`LiveRetro Segment performance glyph ${data.variant}`" :data-input-kind="data.inputKind"
    :data-liveretro-variant="data.variant" overflow="hidden" xmlns="http://www.w3.org/2000/svg">
    <g :transform="outcome.scene.transform || undefined">
      <template v-for="(mark, index) of outcome.scene.marks" :key="index">
        <path v-if="mark.kind === 'sector'" :d="sectorPath(mark)" :fill="mark.fill"
          :data-liveretro-role="mark.role" />
        <circle v-else-if="mark.kind === 'circle'" :cx="mark.at[0]" :cy="mark.at[1]" :r="mark.radius"
          :fill="mark.fill ?? 'none'" :stroke="mark.stroke" :stroke-width="mark.width" :data-liveretro-role="mark.role" />
        <polygon v-else-if="mark.kind === 'polygon'" :points="mark.points.map(point => point.join(',')).join(' ')"
          :fill="mark.fill ?? 'none'" :stroke="mark.stroke" :stroke-width="mark.width" stroke-linejoin="round"
          :data-liveretro-role="mark.role" />
        <line v-else-if="mark.kind === 'line'" :x1="mark.from[0]" :y1="mark.from[1]" :x2="mark.to[0]" :y2="mark.to[1]"
          :stroke="mark.stroke" :stroke-width="mark.width" :data-liveretro-role="mark.role" />
        <text v-else :x="mark.at[0]" :y="mark.at[1]" :fill="mark.fill" :font-size="mark.fontSize" :font-weight="mark.weight"
          text-anchor="middle" font-family="Arial, sans-serif" :data-liveretro-role="mark.role">{{ mark.text }}</text>
      </template>
    </g>
    <g v-if="publicationOutline" shape-rendering="crispEdges" aria-hidden="true" data-liveretro-badge-outline>
      <rect v-for="(rect, index) of publicationOutline" :key="index" v-bind="rect" />
    </g>
  </svg>
</template>
