<script setup lang="ts">
import { computed } from 'vue';
import { pairMatrixStroke, storylinePairMatrixGeometry, type StorylinePairMatrixInput } from './storyline-pair-matrix';

const props = defineProps<{ data: StorylinePairMatrixInput }>();
const geometry = computed(() => storylinePairMatrixGeometry(props.data));
</script>

<template>
  <svg xmlns="http://www.w3.org/2000/svg" :viewBox="'0 0 '+geometry.frame.join(' ')"
    role="img" aria-label="Storyline entity pair matrix" :data-input-kind="data.inputKind"
    :data-storyline-entities="geometry.entityCount ?? 'unknown'" :data-storyline-pairs="geometry.pairCount ?? 'unknown'">
    <rect width="100%" height="100%" fill="white" />
    <g v-if="geometry.publicationContext" fill="none" stroke-linecap="round" stroke-linejoin="round" data-storyline-publication-context>
      <g :opacity="geometry.publicationContext.grid.opacity" data-storyline-publication-grid>
        <path v-for="(track,index) in geometry.publicationContext.grid.paths" :key="index"
          :d="track.d" :stroke="track.color" :stroke-width="track.width" />
      </g>
      <path v-for="(track,index) in geometry.publicationContext.timelines" :key="index"
        :d="track.d" :stroke="track.color" :stroke-width="track.width" data-storyline-publication-track />
    </g>
    <path v-for="(lane, index) in geometry.observedLanes" :key="index" :d="lane.path"
      :fill="lane.fill" :stroke="pairMatrixStroke" :stroke-width="lane.strokeWidth" :data-storyline-display-layer="lane.layer" />
    <g v-for="(column, index) in geometry.columns" :key="index" :data-storyline-pair-column="index">
      <title>{{ column.triplets.map(t => [t.subject, t.predicate, t.object].join(' → ')).join(' · ') }}</title>
      <rect v-for="cell in column.cells.filter(c => !c.active)" :key="cell.id" :x="cell.x" :y="cell.y"
        :width="cell.width" :height="cell.height" :rx="cell.radius" :fill="cell.color" data-storyline-cell="inactive" />
      <line :x1="column.connector.x" :x2="column.connector.x" :y1="column.connector.y1" :y2="column.connector.y2"
        :stroke="pairMatrixStroke" :stroke-width="column.connector.width" data-storyline-connector />
      <rect v-for="cell in column.cells.filter(c => c.active)" :key="cell.id" :x="cell.x" :y="cell.y"
        :width="cell.width" :height="cell.height" :rx="cell.radius" :fill="cell.color" :data-storyline-entity="cell.id"
        data-storyline-cell="active"><title>{{ cell.label }}</title></rect>
    </g>
    <rect :x="geometry.outline.x" :y="geometry.outline.y" :width="geometry.outline.width" :height="geometry.outline.height"
      :rx="geometry.outline.radius" fill="none" :stroke="pairMatrixStroke" :stroke-width="geometry.outline.strokeWidth"
      data-storyline-outline />
  </svg>
</template>
