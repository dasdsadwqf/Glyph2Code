<script lang="ts">
export type BranchTree = import('../_shared/finger-tree').BranchTree;
</script>

<script setup lang="ts">
import { computed } from 'vue';
import {fingerTreeLayout} from '../_shared/finger-tree';

const props = defineProps<{
  tree: BranchTree;
  weights: readonly number[];
  area: number;
  aspect: number;
  referenceExtent: number;
  highlighted?: boolean;
  selectedLeaves?:number[];
  cellFill?:string;
  leafFills?:string[];
  strokeColor?:string;
  lineWidth?:number;
  selectedFill?:string;
  selectedStroke?:string;
  selectedStrokeWidth?:number;
}>();

const layout = computed(() => fingerTreeLayout(props));
</script>

<template>
  <svg :viewBox="`${-referenceExtent/2} ${-referenceExtent/2} ${referenceExtent} ${referenceExtent}`"
    role="img" aria-label="Finger branch treemap glyph">
    <rect v-for="{ branch, ...rect } in layout.cells" :key="branch" v-bind="rect" :fill="selectedLeaves?.includes(branch)?selectedFill??'#f497c2':leafFills?.[branch]??cellFill??'#eee'" :data-branch="branch" />
    <g :stroke="strokeColor ?? (highlighted ? '#db5997' : '#252525')" :stroke-width="lineWidth??1.1">
      <line v-for="(line, i) in layout.dividers" :key="i" v-bind="line" />
      <rect v-bind="layout.frame" fill="none" data-channel="finger-area" />
    </g>
    <template v-if="selectedLeaves?.length"><template v-for="cell in layout.cells" :key="'selected'+cell.branch"><rect v-if="selectedLeaves.includes(cell.branch)" :x="cell.x" :y="cell.y" :width="cell.width" :height="cell.height" fill="none" :stroke="selectedStroke??'#e51a86'" :stroke-width="selectedStrokeWidth??lineWidth??1.1"/></template></template>
  </svg>
</template>
