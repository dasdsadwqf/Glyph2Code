<script setup lang="ts">
import { computed } from 'vue';
import { fieldSketchMarks, fieldSketchViewport, type FieldSketch } from './field-sketch';

const props = defineProps<{ data: FieldSketch; fitViewport?: boolean }>();
const marks = computed(() => fieldSketchMarks(props.data));
const viewBox = computed(() => (
  props.fitViewport ? fieldSketchViewport(props.data, marks.value.flatMap(mark => mark.paths)) : [0,0,...props.data.frame]
).join(' '));
</script>

<template>
  <svg :viewBox="viewBox" role="img" aria-label="Hand-drawn planar vector field glyph">
    <g :transform="`translate(${data.tail[0]} ${data.tail[1]}) rotate(${data.bearing})`" :fill="data.ink" data-field-sketch>
      <path v-for="(mark,i) in marks" :key="i" :d="mark.paths.join(' ')"
        :fill-opacity="mark.opacity" :fill-rule="mark.fillRule" />
    </g>
  </svg>
</template>
