<script setup lang="ts">
import { computed } from 'vue';
import { flatTenderPaths, flatTenderViewport, spatialTenderLayers, type TenderDiagramData } from './tender-diagram';

const props = defineProps<{ values: TenderDiagramData; fitViewport?: boolean }>();
const paths = computed(() => props.values.kind==='flat' ? flatTenderPaths(props.values) : []);
const layers = computed(() => props.values.kind==='spatial' ? spatialTenderLayers(props.values) : []);
const flatView = computed(() => props.fitViewport ? flatTenderViewport(paths.value) : '-1.3 -1.3 2.6 2.6');
</script>

<template>
  <svg v-if="values.kind==='flat'" class="semantic-glyph" :viewBox="flatView" role="img" aria-label="Tender two-dimensional comparison">
    <path v-for="(part,i) in paths" :key="i" :d="part.d" :stroke="part.stroke" stroke-width=".019" fill="none"
      :stroke-dasharray="part.role==='occluded' ? '.095 .04 .017 .04' : part.role==='axis' ? '.05 .035' : undefined"
      :data-tender-contour="part.role" />
  </svg>
  <svg v-else class="semantic-glyph" viewBox="-49 -49 98 98" role="img" aria-label="Tender three-dimensional comparison">
    <g v-for="(layer,i) in layers" :key="i" :opacity="layer.alpha">
      <polygon v-for="(face,j) in layer.faces" :key="j" :points="face.points" :fill="face.fill"
        :stroke="face.fill" stroke-width=".18" data-tender-diagram-face />
    </g>
  </svg>
</template>
