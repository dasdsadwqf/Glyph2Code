<script setup lang="ts">
import { computed } from 'vue';
import { phraseAppearance, type TextDocumentGlyph } from './textGenetics';

const props = defineProps<{ data: TextDocumentGlyph }>();
const display = computed(() => phraseAppearance(props.data));
const bar = computed(() => props.data.bar ?? props.data.frame);
</script>

<template>
  <svg :viewBox="data.frame.join(' ')" role="img" aria-label="TextGenetics document glyph">
    <g :transform="`translate(${bar[0]} ${bar[1]})`">
      <rect :width="bar[2]" :height="bar[3]" :fill="display.background" data-document-background />
      <rect v-for="item in display.essentials" :key="item.x" :x="item.x" :width="item.width"
        :height="bar[3]" :fill="display.essenceColor" data-document-essence />
      <rect v-for="item in display.markers" :key="item.x" :x="item.x" :width="item.width"
        :y="bar[3]/2" :height="bar[3]/2" :fill="display.hitColor" data-document-hit />
      <rect v-for="item in display.ticks" :key="item.x" :x="item.x" :width="item.width"
        :height="bar[3]" fill="#fff" data-document-tick />
    </g>
  </svg>
</template>
