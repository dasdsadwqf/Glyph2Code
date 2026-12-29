<script setup lang="ts">
import { computed } from 'vue';
import { welfareGeometry, type WelfareData } from '../_shared/visMatchmaker';

const props = defineProps<{ data: WelfareData }>();
const geometry = computed(() => welfareGeometry(props.data));
</script>

<template>
  <svg :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="VisMatchmaker hierarchical welfare">
    <rect width="100%" height="100%" fill="white" />
    <path v-for="arc in geometry.arcs" :key="`${arc.depth}-${arc.index}`"
          :data-welfare-level="arc.depth" :data-welfare-group="arc.index" :d="arc.path" :fill="arc.color" />
    <circle data-overall-welfare :cx="data.center[0]" :cy="data.center[1]" :r="geometry.rootRadius" fill="#b8b8ba" />
  </svg>
</template>
