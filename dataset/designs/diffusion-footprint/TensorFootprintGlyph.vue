<script setup lang="ts">
import { computed } from 'vue';
import { tensorFootprint, type TensorFootprint } from '../_shared/diffusion-variation';

const props = defineProps<{ data: TensorFootprint }>();
const footprint = computed(() => tensorFootprint(props.data));
</script>

<template>
  <svg role="img" aria-label="Tensor ensemble member glyph" :viewBox="data.frame.join(' ')">
    <rect v-bind="footprint" fill="#080808" data-tensor-footprint />
  </svg>
</template>
