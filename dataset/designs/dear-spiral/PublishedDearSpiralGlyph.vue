<script setup lang="ts">
import { ref, watchPostEffect } from 'vue';
import type { DearSpiral } from '../_shared/dear-spiral';
import { paintPublishedSpiral, type RibbonMaterial, type SpiralMood } from '../_shared/dear-spiral-surface';

const props = defineProps<{ data: DearSpiral & { mood: SpiralMood }; material: RibbonMaterial }>();
const canvas = ref<HTMLCanvasElement>();
watchPostEffect(() => {
  const context = canvas.value?.getContext('2d', { willReadFrequently: true });
  if (context) paintPublishedSpiral(context, props.data, props.material, props.data.mood);
});
</script>

<template>
  <canvas ref="canvas" :width="data.frame[0]" :height="data.frame[1]"
    style="display:block;width:100%;height:100%;object-fit:contain" role="img"
    :aria-label="`Dear Pictograph spiral, ${data.mood}`" :data-mood="data.mood" />
</template>
