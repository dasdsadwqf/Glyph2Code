<script setup lang="ts">
import { ref, watchPostEffect } from 'vue';
import { paintTableScore, type TablePrint, type TableScore } from './ensemble-table-print';

const props = defineProps<{ data: TableScore; appearance: TablePrint }>();
const canvas = ref<HTMLCanvasElement>();
watchPostEffect(() => {
  const context = canvas.value?.getContext('2d', { willReadFrequently: true });
  if (context) paintTableScore(context, props.appearance, props.data);
});
</script>

<template>
  <canvas ref="canvas" :width="appearance.frame[0]" :height="appearance.frame[1]" role="img"
    :aria-label="`EnsembleLens score ${data.score.toFixed(2)}`"
    style="display:block;width:100%;height:100%;object-fit:contain" />
</template>
