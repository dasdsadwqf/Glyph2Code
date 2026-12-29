<script setup lang="ts">
import { computed, useId } from 'vue';
import TargetVueRelationRecordGlyph from './TargetVueRelationRecordGlyph.vue';
import { targetVueAnomalyFill } from '../_shared/targetvue';
import { relationCurve, type TargetVueRelation } from './targetvue-relation';
import type { TargetVueRelationRecordData } from './targetvue-relation-record';
import type { TargetVueLocalDisplay } from './targetvue-local-display';

const props = defineProps<{
  data: TargetVueRelation | TargetVueRelationRecordData;
  publicationDisplay?: TargetVueLocalDisplay;
}>();

function isLegacy(data: TargetVueRelation | TargetVueRelationRecordData): data is TargetVueRelation {
  if (!data || typeof data !== 'object' || 'inputKind' in data || !Array.isArray(data.frame) || data.frame.length !== 2) return false;
  const [width, height] = data.frame;
  const pair = (value: unknown) => Array.isArray(value) && value.length === 2 && value.every(Number.isFinite);
  const unit = (value: number) => Number.isFinite(value) && value >= 0 && value <= 1;
  return Number.isFinite(width) && width > 0 && Number.isFinite(height) && height > 0 &&
    Number.isFinite(data.focus) && Array.isArray(data.nodes) && Array.isArray(data.edges) &&
    data.nodes.every(node => node && typeof node === 'object' && Number.isFinite(node.id) &&
      pair(node.center) && Number.isFinite(node.radius) && node.radius >= 0 && unit(node.anomalyTone) && unit(node.outline)) &&
    data.edges.every(edge => edge && typeof edge === 'object' && Number.isFinite(edge.source) &&
      Number.isFinite(edge.target) && pair(edge.bend));
}

const routes = computed(() => {
  const data = props.data;
  if (!isLegacy(data)) return [];
  const nodes = new Map(data.nodes.map(node => [node.id,node.center]));
  return data.edges.flatMap(edge => {
    const start = nodes.get(edge.source);
    const end = nodes.get(edge.target);
    return start && end ? [relationCurve(start,end,edge.bend)] : [];
  });
});
const arrow = useId();
</script>

<template>
  <TargetVueRelationRecordGlyph v-if="!isLegacy(data)" :data="data" :publication-display="publicationDisplay" />
  <svg v-else class="targetvue-relation" :viewBox="`0 0 ${data.frame.join(' ')}`"
    role="img" :aria-label="`TargetVue User ${data.focus} ’s relationships`">
    <rect width="100%" height="100%" fill="white" />
    <defs>
      <marker :id="arrow" viewBox="0 0 6 6" markerWidth="4" markerHeight="4" refX="6" refY="3" orient="auto">
        <path d="M0,0L6,3L0,6L2,3Z" fill="#202020" />
      </marker>
    </defs>
    <circle v-for="node in data.nodes" :key="node.id" :data-user="node.id"
      :cx="node.center[0]" :cy="node.center[1]" :r="node.radius"
      :fill="targetVueAnomalyFill(node.anomalyTone)" stroke="#222" :stroke-opacity="node.outline" stroke-width="1.3" />
    <path v-for="(path, index) in routes" :key="index" class="relation-route" :d="path"
      fill="none" stroke="#737373" stroke-width="2" :marker-end="`url(#${arrow})`" />
  </svg>
</template>
