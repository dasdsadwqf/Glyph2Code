<script setup lang="ts">
import { computed } from 'vue';
import { tensorFaces, type TensorOrientation, type TensorShape } from '../_shared/tensor';

const props = defineProps<{
  shape: TensorShape;
  uniaxiality: number;
  biaxiality: number;
  orientation: TensorOrientation;
  referenceExtent?: number;
}>();
const faces = computed(() => tensorFaces(props.shape, props.uniaxiality, props.biaxiality, props.orientation));
const extent = computed(() => Math.max(props.referenceExtent ?? 100,
  2.12*Math.max(0, ...faces.value.map(face => face.extent))));
</script>

<template>
  <svg :viewBox="`${-extent/2} ${-extent/2} ${extent} ${extent}`" role="img" aria-label="实验张量 glyph">
    <polygon v-for="(face, i) in faces" :key="i" :points="face.points"
      :fill="`rgb(${face.shade} ${face.shade} ${face.shade})`"
      :stroke="`rgb(${face.shade} ${face.shade} ${face.shade})`" stroke-width=".13" data-tensor-face />
  </svg>
</template>
