<script setup lang="ts">
import { computed } from 'vue';
import { assignmentGeometry, clickstreamGeometry, dropoutPalette, type DropoutValues } from '../_shared/dropout';
import { annularPath } from '../_shared/smartadp';

const props = defineProps<{ values: DropoutValues; fitViewport?: boolean }>();
const viewBox = computed(() => props.fitViewport ? '-39 -39 78 78' : '-37 -37 74 74');
const outer = computed(() => Math.max(0,Number(props.values.outerRadius)||0));
const inner = computed(() => Math.max(0,Number(props.values.innerRadius)||0));
const wedges = computed(() => clickstreamGeometry(outer.value,inner.value,props.values.clickShares));
const score = computed(() => props.values.assignment ? assignmentGeometry(props.values.assignment) : null);
</script>

<template>
  <svg :viewBox="viewBox" role="img" aria-label="DropoutSeer weekly activity glyph" data-dropout-glyph>
    <template v-for="wedge in wedges" :key="wedge.channel">
      <circle v-if="wedge.full" :r="(outer+inner)/2" fill="none"
        :stroke="dropoutPalette[wedge.channel]" :stroke-width="outer-inner" :data-click-channel="wedge.channel" />
      <path v-else :d="annularPath(0,0,outer,inner,wedge.start,wedge.end)"
        :fill="dropoutPalette[wedge.channel]" :data-click-channel="wedge.channel" />
    </template>
    <circle v-if="!outer && score" r="7.7" fill="#888" />
    <g v-if="score" stroke="#333" stroke-width="1.65" fill="none">
      <circle v-if="score.full" :r="score.radius" data-assignment-arc />
      <path v-else-if="score.arc" :d="score.arc" data-assignment-arc />
      <path v-if="score.lower" :d="score.lower" data-assignment-lower />
      <path v-if="score.upper" :d="score.upper" />
      <circle :cx="score.dot.x" :cy="score.dot.y" r="4.3" fill="#222" stroke="none" data-assignment-mean />
    </g>
  </svg>
</template>
