<script setup lang="ts">
import { computed, useId } from 'vue';
import { fruitDesigns, gasDesigns, type QuiltCategoryData } from '../_shared/dataquilt';

const { data } = defineProps<{ data: QuiltCategoryData }>();
const gas = computed(() => data.mode === 'gas' ? gasDesigns[data.category] : undefined);
const fruit = computed(() => data.mode === 'fruit' ? fruitDesigns[data.category] : undefined);
const ink = useId();
const transform = computed(() => {
  const [x, y, width, height] = data.bounds;
  return `translate(${x} ${y}) scale(${width/100} ${height/100})`;
});
const fruitTransform = computed(() => {
  if (!fruit.value) return '';
  const [x, y, width, height] = fruit.value.artBounds;
  return `scale(${100/width} ${100/height}) translate(${-x} ${-y})`;
});
</script>

<template>
  <svg class="dataquilt-category-glyph" :viewBox="`0 0 ${data.frame.join(' ')}`"
    role="img" :aria-label="gas?.name ?? fruit?.name">
    <defs v-if="fruit">
      <radialGradient :id="ink" cx="32%" cy="26%" r="70%">
        <stop offset="0" :stop-color="fruit.light" />
        <stop offset="1" :stop-color="fruit.dark" />
      </radialGradient>
    </defs>
    <g :transform="transform">
      <g v-if="gas" data-quilt-gas>
        <g :transform="`skewX(${gas.tilt})`">
          <path data-quilt-gas-fill d="M7 6Q53 1 94 5L97 90Q56 93 9 95Q4 61 7 6Z"
            :fill="gas.fill" stroke="#151313" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" />
          <text x="51" y="67" text-anchor="middle" fill="#171414"
            font-family="Comic Sans MS, cursive" font-style="italic" :font-size="gas.symbol.length > 2 ? 40 : 50">{{ gas.symbol }}</text>
        </g>
      </g>
      <g v-if="fruit" data-quilt-fruit :transform="fruitTransform">
        <path data-quilt-fruit-shape :d="fruit.silhouette" :fill="`url(#${ink})`" />
        <g v-if="fruit.leaf" :transform="data.category === 'orange' ? 'translate(104 0) scale(-1 1)' : undefined">
          <path d="M48 34Q48 21 59 12" fill="none" stroke="#66432a" stroke-width="3.1" stroke-linecap="round" />
          <path d="M50 20Q24 25 19 8Q34-4 50 20Z" fill="#649423" />
          <path d="M24 8L47 18" fill="none" stroke="#41681a" stroke-width="2" />
        </g>
        <path v-else d="M35 10Q40 20 48 22Q53 14 60 10" fill="none" stroke="#995139" stroke-width="3" />
      </g>
    </g>
  </svg>
</template>
