<script setup lang="ts">
import { computed, useId } from 'vue';
import { eyeFlowerPetals, type EyeFlowerData } from '../_shared/gazeGlyphs';

const props = defineProps<{ data: EyeFlowerData }>();
const petals = computed(() => eyeFlowerPetals(props.data));
const clipId = useId();
</script>

<template>
  <svg :viewBox="`0 0 ${data.frame.join(' ')}`" role="img" aria-label="EyeFlower classification confidence">
    <defs>
      <clipPath :id="clipId"><circle :r="data.thumbnailRadius" /></clipPath>
    </defs>
    <rect width="100%" height="100%" fill="white" />
    <g :transform="`translate(${data.center.join(' ')})`">
      <g v-for="petal in petals" :key="petal.index" :transform="`rotate(${petal.rotation})`" :data-eye-petal="petal.index">
        <path :d="petal.outerPath" :fill="data.backdrop" :stroke="data.outline" :stroke-width="data.radius * .008" />
        <path v-if="petal.visible" :d="petal.innerPath" :fill="petal.color" data-eye-confidence />
      </g>
      <image :href="data.thumbnail" :x="-data.thumbnailRadius" :y="-data.thumbnailRadius"
             :width="data.thumbnailRadius * 2" :height="data.thumbnailRadius * 2"
             :clip-path="`url(#${clipId})`" preserveAspectRatio="none" data-gaze-thumbnail />
      <circle :r="data.thumbnailRadius" fill="none" stroke="white" :stroke-width="data.radius * .008" />
    </g>
  </svg>
</template>
