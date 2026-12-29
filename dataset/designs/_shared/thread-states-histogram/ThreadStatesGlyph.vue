<script setup lang="ts">
import { computed } from 'vue';
import { projectThreadStates, threadStatesArea, type ThreadStatesData } from './thread-states';

const props = defineProps<{ values: ThreadStatesData }>();
const marks = computed(() => {
  const { mode, amount, values, weights, ordinalPitch, descending } = props.values;
  return projectThreadStates(mode, amount, values, weights, ordinalPitch, descending);
});
const frame = computed(() => {
  const width = Math.max(80, props.values.amount);
  const height = Math.max(24, ...marks.value.map((mark) => -mark.y));
  return `${(props.values.amount-width)/2 - 2} ${-height-2} ${width+4} ${height+6}`;
});
const fill = computed(() => props.values.baseline === 'neutral' ? props.values.color : '#cacbcd');
</script>

<template>
  <svg :viewBox="frame" role="img" aria-label="ThreadStates feature distribution glyph">
    <path v-if="values.mode === 'numeric'" :d="threadStatesArea(marks)" :fill="fill" data-thread-area />
    <template v-else>
      <rect v-for="(mark, index) in marks" :key="index" :x="mark.x" :y="mark.y"
        :width="mark.width" :height="mark.height" :fill="fill" :data-thread-mark="index" />
    </template>
    <line v-if="values.baseline !== 'none'" x1="0" :x2="values.amount" y1="1" y2="1"
      :stroke="values.baseline === 'state' ? values.color : '#7f8084'"
      :stroke-width="values.baseline === 'state' ? 1.9 : .74" data-thread-baseline />
  </svg>
</template>
