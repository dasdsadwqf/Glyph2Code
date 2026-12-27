<script setup lang="ts">
import { computed } from 'vue';
import { projectTopic, type HaviorTopic } from './havior-topic';

const props = defineProps<{ data: HaviorTopic }>();
const shape = computed(() => projectTopic(props.data));
</script>

<template>
  <svg role="img" :aria-label="data.label.join(' ')" :viewBox="data.frame.join(' ')">
    <polygon data-havior-topic :points="shape.points" :fill="shape.fill" :stroke="shape.outline"
      :stroke-width="shape.strokeWidth" stroke-linejoin="round" />
    <text :x="data.center[0]" :y="data.center[1]" :fill="shape.text" font-family="Arial, sans-serif"
      :font-size="data.fontSize" text-anchor="middle" dominant-baseline="central"
      :text-decoration="shape.strike ? 'line-through' : undefined"
      :font-weight="data.state === 'active' || data.state === 'selected' ? 700 : 400">
      <tspan v-for="(line, i) in data.label" :key="i" :x="data.center[0]"
        :y="data.center[1] + (i - (data.label.length - 1) / 2) * data.fontSize * 1.11">{{ line }}</tspan>
    </text>
  </svg>
</template>
