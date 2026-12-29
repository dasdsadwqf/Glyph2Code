<script setup lang="ts">
import { computed } from 'vue';
import { generalTensor2d, tensorPath, type GeneralTensor2dData } from '../_shared/general-tensor-2d';

const props = defineProps<{ values: GeneralTensor2dData }>();
const geometry = computed(() => generalTensor2d(props.values.gamma,props.values.radial,props.values.orientation));
</script>

<template>
  <svg viewBox="-1.1 -1.1 2.2 2.2" role="img" aria-label="General two-dimensional tensor glyph" :data-tensor-regime="geometry.regime">
    <template v-if="geometry.patches.length">
      <path v-for="(patch,index) in geometry.patches" :key="index"
        :d="tensorPath(patch.points)" :fill="patch.fill" data-general-tensor-patch />
    </template>
    <path v-else-if="geometry.regime === 'line'" :d="tensorPath(geometry.outline,false)"
      :stroke="geometry.fill" stroke-width=".052" data-general-tensor-outline />
    <path v-else :d="tensorPath(geometry.outline)" :fill="geometry.fill" data-general-tensor-outline />
  </svg>
</template>
