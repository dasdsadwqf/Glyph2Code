<script setup lang="ts">
import { computed } from 'vue';
import { annularPath } from '../smartadp';
import { projectPairIntersection, type AggreSetData } from './aggre-set';

const props = defineProps<{ values: AggreSetData }>();
const glyph = computed(() => {
  const { mode,areaRatio,selectedRatio,strength } = props.values;
  return projectPairIntersection(mode,areaRatio,selectedRatio,strength);
});
</script>

<template>
  <svg viewBox="-44 -44 88 88" role="img" aria-label="AggreSet set intersection glyph">
    <circle :r="glyph.radius" :fill="glyph.fill" data-intersection-area />
    <circle v-if="glyph.preview === 1" :r="glyph.radius" fill="#ff6a25" data-selected-sector />
    <path v-else-if="glyph.preview > 0" :d="annularPath(0,0,glyph.radius,0,-90,glyph.endAngle)"
      fill="#ff6a25" data-selected-sector />
    <template v-if="values.mode === 'relative'">
      <circle v-if="values.relation === 'identical'" r="39" fill="none" stroke="#3f00ff" stroke-width="3" data-subset-border />
      <path v-else-if="values.relation !== 'none'" :d="values.relation === 'upper' ? 'M -39 0 A 39 39 0 0 1 39 0' : 'M 0 -39 A 39 39 0 0 1 0 39'"
        fill="none" stroke="#3f00ff" stroke-width="3" data-subset-border />
    </template>
  </svg>
</template>
