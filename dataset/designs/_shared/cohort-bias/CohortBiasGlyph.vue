<script setup lang="ts">
import { computed } from 'vue';
import { cohortNodeGeometry,cohortFilterGeometry,cohortOverlapGeometry,type CohortNodeData,type CohortFilterData,type CohortOverlapData } from './cohortBias';
const props = defineProps<{ node?: CohortNodeData; filter?: CohortFilterData; overlap?: CohortOverlapData }>();
const nodeGeometry = computed(() => props.node && cohortNodeGeometry(props.node));
const filterGeometry = computed(() => props.filter && cohortFilterGeometry(props.filter));
const overlapGeometry = computed(() => props.overlap && cohortOverlapGeometry(props.overlap));
</script>

<template>
  <svg v-if="node && nodeGeometry" :viewBox="nodeGeometry.viewport.join(' ')" role="img" aria-label="Group size and selection drift">
    <rect :x="nodeGeometry.viewport[0]" :y="nodeGeometry.viewport[1]" :width="nodeGeometry.viewport[2]" :height="nodeGeometry.viewport[3]" fill="white" />
    <circle :cx="node.center[0]" :cy="node.center[1]" :r="node.radius" fill="white" />
    <circle data-cohort-size :cx="node.center[0]" :cy="node.center[1]" :r="nodeGeometry.innerRadius" :fill="nodeGeometry.fill" />
    <circle data-cohort-reference :cx="node.center[0]" :cy="node.center[1]" :r="node.radius" fill="none" :stroke="node.border" :stroke-width="node.borderWidth" />
    <rect v-if="node.role === 'baseline'" data-cohort-role
          :x="nodeGeometry.marker.position[0]-nodeGeometry.marker.width/2" :y="nodeGeometry.marker.position[1]-nodeGeometry.marker.height/2"
          :width="nodeGeometry.marker.width" :height="nodeGeometry.marker.height" fill="#cccccc" stroke="#aaaaaa" :stroke-width="node.borderWidth" />
    <polygon v-else-if="node.role === 'focus'" data-cohort-role :points="nodeGeometry.triangle" fill="#cccccc" stroke="#aaaaaa" :stroke-width="node.borderWidth" />
    <line v-if="node.excluded" data-cohort-excluded :x1="node.center[0]-node.radius*.8" :y1="node.center[1]-node.radius*.8"
          :x2="node.center[0]+node.radius*.8" :y2="node.center[1]+node.radius*.8" stroke="#333333" :stroke-width="node.radius*.12" />
  </svg>
  <svg v-else-if="filter && filterGeometry" :viewBox="`0 0 ${filter.frame.join(' ')}`" role="img" aria-label="Filter step drift">
    <rect width="100%" height="100%" fill="white" />
    <g :fill="filterGeometry.fill">
      <g v-if="filter.excludedShown" :transform="`translate(${filter.center.join(' ')})`" data-filter-branch>
        <rect v-for="angle in [0,120,240]" :key="angle" :x="-filter.gate[0]/2" :y="-filter.gate[1]/2"
              :width="filter.gate[0]" :height="filter.gate[1]*.7" :transform="`rotate(${angle})`" />
      </g>
      <g v-else data-filter-hidden><rect v-bind="filterGeometry.gate" /><rect v-bind="filterGeometry.tab" /></g>
    </g>
    <g fill="none" :stroke="filterGeometry.fill" :stroke-width="filterGeometry.width">
      <path data-filter-incoming :d="filterGeometry.incoming" />
      <path v-for="(path,i) in filterGeometry.outgoing" :key="i" :data-filter-outgoing="i" :d="path"
            :stroke="filterGeometry.outgoingStyles[i].fill" :stroke-width="filterGeometry.outgoingStyles[i].width" />
    </g>
  </svg>
  <svg v-else-if="overlap && overlapGeometry" :viewBox="`0 0 ${overlap.frame.join(' ')}`" role="img" aria-label="Group overlap">
    <rect width="100%" height="100%" fill="white" />
    <path data-cohort-union :d="overlapGeometry.outline" fill="#cccccc" stroke="#999999" :stroke-width="overlap.strokeWidth" />
    <line v-if="overlapGeometry.sharedWidth > 0" data-cohort-intersection
          :x1="overlapGeometry.sharedX" :x2="overlapGeometry.sharedX+overlapGeometry.sharedWidth"
          :y1="overlapGeometry.separatorY" :y2="overlapGeometry.separatorY" stroke="#999999"
          :stroke-width="overlap.strokeWidth" :stroke-dasharray="`${overlap.strokeWidth*2} ${overlap.strokeWidth*2}`" />
  </svg>
</template>
