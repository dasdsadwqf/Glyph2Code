<script setup lang="ts">
import { ref, watchPostEffect } from 'vue';
import type { SpiralMood } from '../_shared/dear-spiral-surface';
import { paintPublishedVr, type VrAppearance } from './dear-vr-surface';

const props = defineProps<{ data: { mood: SpiralMood }; appearance: VrAppearance }>();
const canvas = ref<HTMLCanvasElement>();
watchPostEffect(() => {
  const context = canvas.value?.getContext('2d', { willReadFrequently: true });
  if (context) paintPublishedVr(context, props.appearance, props.data.mood);
});
</script>

<template>
  <canvas ref="canvas" :width="appearance.frame[0]" :height="appearance.frame[1]"
    style="display:block;width:100%;height:100%;object-fit:contain" role="img"
    :aria-label="`Dear Pictograph VR spiral, ${data.mood}`" :data-mood="data.mood" />
</template>
