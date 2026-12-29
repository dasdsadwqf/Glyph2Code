<script setup lang="ts">
import { computed } from 'vue';
import { bookJourneyEncoding, type BookJourney } from './book-journey';

const props = defineProps<{ data: BookJourney }>();
const shape = computed(() => bookJourneyEncoding(props.data));
</script>

<template>
  <svg :viewBox="`0 0 ${data.frame[0]} ${data.frame[1]}`" role="img" aria-label="Book circulation phase glyph">
    <rect width="100%" height="100%" fill="#fff" />
    <g :transform="`translate(${data.center[0]} ${data.center[1]})`">
      <circle v-if="!shape.slices.length" :r="data.radius" :fill="shape.color" data-book-fill />
      <path v-for="(slice, i) in shape.slices" :key="i" :d="slice.path" :fill="slice.color"
        stroke="#fff" :stroke-width="data.radius*.025" data-book-slice />
      <path v-if="shape.highlight" :d="shape.highlight.path"
        :fill="shape.highlight.rim ? 'none' : shape.highlight.color"
        :stroke="shape.highlight.rim ? shape.highlight.color : shape.slices.length ? '#fff' : 'none'"
        :stroke-width="data.radius*(shape.highlight.rim ? .034 : .023)" data-book-emphasis />
      <text x="0" :y="data.radius*.155" :font-size="data.radius*.424" text-anchor="middle"
        font-family="Arial, sans-serif" fill="#0a0a0a" data-book-stage>{{ shape.label }}</text>
    </g>
  </svg>
</template>
