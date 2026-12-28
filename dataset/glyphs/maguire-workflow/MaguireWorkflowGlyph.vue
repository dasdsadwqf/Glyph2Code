<script setup lang="ts">
import { computed } from 'vue';
import { jointArc } from '../_shared/mcdaRotation';
import { materialEncoding } from '../_shared/material-granularity';
import { ioInk, operationRanges, parodyBadge, parodyEncoding, processAppearance, processOutline, workflowBranches, workflowSymbol, type MaguireData } from './maguire';

const props = defineProps<{ data:MaguireData }>();
const metaphor = computed(() => props.data.kind==='process' || props.data.kind==='io'
  ? materialEncoding('counted-metaphor',props.data.level,{accent:'#f36f21',neutral:'#d1d3d4'}).polygons : []);
const branches = workflowBranches(42,62);
const categories = computed(() => props.data.kind==='io' ? ioInk(props.data.category) : null);
const environment = computed(() => props.data.kind==='process' || props.data.kind==='alternative'
  ? processAppearance(props.data.environment) : null);
const parody = computed(() => props.data.kind==='alternative-source' ? parodyEncoding(props.data) : null);
</script>

<template>
  <svg :viewBox="data.viewport.join(' ')" preserveAspectRatio="none" role="img" aria-label="Maguire 工作流 glyph">
    <g :transform="'scale('+data.scale+')'" data-scale>
      <g v-if="data.kind==='io' && categories">
        <g v-if="categories.halo" data-halo fill="none" stroke="#81a32b" stroke-width=".8" opacity=".74">
          <polyline v-for="(branch,i) in branches" :key="i" :points="branch.map(point => point.join(',')).join(' ')" />
        </g>
        <circle r="39.5" fill="white" :stroke="categories.stroke" stroke-width="9" data-io />
        <path v-if="data.category==='label'" data-label d="M-6-5H6L0 7Z" :fill="categories.stroke" />
      </g>
      <g v-else-if="parody" data-source-parody>
        <path :d="parodyBadge(3.8,1.7,121.4,137.5,161.1,15)" :fill="parody.frame" data-parody-environment />
        <path :d="parodyBadge(11.7,9.4,105.6,130.6,149.7,12)" :fill="parody.edge" data-parody-operation />
        <path :d="parodyBadge(19.2,17.6,91.1,124.2,141.7,10)" fill="white" />
        <path :d="workflowSymbol(parody.symbol)" fill="black" transform="translate(64.5 78) scale(1.72 1.67)" data-parody-material />
      </g>
      <g v-else-if="data.kind==='alternative' && environment">
        <path :d="processOutline('original')" fill="#404041" />
        <path :d="processOutline('alternative')" :fill="environment.interior" :stroke="data.outline" stroke-width="5" data-outline />
        <path :d="workflowSymbol(data.shape)" fill="black" :transform="'scale('+data.inset+')'" data-basic-shape />
      </g>
      <g v-else-if="data.kind==='process' && environment">
        <path :d="processOutline('original')" :fill="environment.frame" :stroke="environment.frame==='#fff'?'#404041':'none'"
          stroke-width="1.7" data-frame />
        <circle :r="data.cutout" :fill="environment.interior" data-process-interior />
        <path v-for="(arc,i) in operationRanges(data.operation)" :key="i" :d="jointArc([0,0],data.cutout*.78,arc)"
          data-operation stroke="#a7a9ac" stroke-width="5.8" fill="none" />
      </g>
      <g v-if="data.kind==='process' || (data.kind==='io' && data.category==='material')" :transform="'scale('+data.inset+')'" data-metaphor>
        <polygon v-for="(item,i) in metaphor" :key="i" :points="item.points.map(point => point.join(',')).join(' ')" :fill="item.fill" />
      </g>
    </g>
  </svg>
</template>
