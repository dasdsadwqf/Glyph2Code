<script setup lang="ts">
import { computed } from 'vue';
import { renderNematic, type NematicData } from '../nematic';

const props = defineProps<{ values: NematicData }>();
const model = computed(() => renderNematic(props.values));
</script>

<template>
  <svg class="semantic-glyph" viewBox="-36 -34 72 68" role="img" aria-label="Superellipsoid tensor">
    <path v-if="model.wire" :d="model.wire" fill="none" stroke="#54585b" stroke-width=".2" stroke-opacity=".55" />
    <polygon v-for="(face, index) in model.faces" :key="index" :points="face.points"
      :fill="`rgb(${face.shade},${face.shade},${face.shade})`"
      :stroke="`rgb(${face.shade},${face.shade},${face.shade})`" stroke-width=".12" />
  </svg>
</template>
