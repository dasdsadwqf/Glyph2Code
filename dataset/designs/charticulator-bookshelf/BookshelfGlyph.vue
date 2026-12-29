<script setup lang="ts">
import { computed } from 'vue';
import { bookshelfStar, bookshelfStrip, type BookshelfData } from './bookshelf-glyph';

const props = defineProps<{ data: BookshelfData; showStar: boolean }>();
const outline = computed(() => bookshelfStrip(props.data, 1));
const tint = computed(() => bookshelfStrip(props.data, Number(props.data.fraction) || 0));
const ratingStar = computed(() => {
  if (!props.showStar) return [];
  return bookshelfStar(props.data, props.data.star ?? {
    along: .5, depth: .5, radius: 1.4, bearing: -Math.PI / 2, innerRatio: .382,
  });
});
const viewBox = computed(() => {
  const [width, height] = props.data.frame;
  const padding = props.data.outline / 2;
  const positions = [...outline.value, ...ratingStar.value];
  const left = Math.min(0, ...positions.map(([x]) => x - padding));
  const top = Math.min(0, ...positions.map(([, y]) => y - padding));
  const right = Math.max(width, ...positions.map(([x]) => x + padding));
  const bottom = Math.max(height, ...positions.map(([, y]) => y + padding));
  return `${left} ${top} ${right - left} ${bottom - top}`;
});
const points = (path: number[][]) => path.map(point => point.join(',')).join(' ');
</script>

<template>
  <svg :viewBox="viewBox" role="img" aria-label="Charticulator bookshelf">
    <polygon data-book="face" :points="points(outline)"
      :fill="data.category === 'fiction' ? '#a0d99b' : '#fcad6a'" stroke="black" :stroke-width="data.outline" />
    <polygon v-if="Number(data.fraction) > 0" data-book="tint" :points="points(tint)" fill="black" fill-opacity=".10" />
    <polygon v-if="ratingStar.length" data-book="star" :points="points(ratingStar)" fill="black" />
  </svg>
</template>
