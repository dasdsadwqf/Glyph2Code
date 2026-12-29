<script lang="ts">
export interface DataInkTree {
  crown: 'lobed' | 'oval';
  fruitTree: boolean | null;
}
</script>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{ values: DataInkTree }>();
const crowns = {
  lobed: {
    edge: 'M47 83 C35 86 19 81 14 71 C8 62 13 53 20 49 C7 43 13 22 29 21 C29 8 42 2 53 6 C64 5 76 16 75 28 C88 33 89 45 81 53 C92 61 85 74 75 77 C69 86 58 88 47 83Z',
    color: 'M48 10 C37 10 30 16 31 28 C20 24 11 41 25 47 C23 51 12 57 18 69 C24 80 39 83 45 77 C48 58 50 40 50 24 C51 18 51 13 48 10Z',
  },
  oval: {
    edge: 'M50 85 C38 82 25 66 20 49 C13 30 21 11 38 6 C56 0 75 10 81 26 C91 47 74 78 56 86Z',
    color: 'M48 8 C31 8 21 22 22 37 C23 55 40 77 49 82 C47 64 50 47 49 31 C49 20 53 13 48 8Z',
  },
};
const shape = computed(() => crowns[props.values.crown]);
const fruit = [[40, 23], [57, 29], [36, 43], [61, 49], [44, 62], [55, 69]];
</script>

<template>
  <svg viewBox="0 0 100 105" role="img" aria-label="DataInk garden tree glyph" xmlns="http://www.w3.org/2000/svg">
    <path d="M47 81 Q48 91 48 101 M55 83 Q56 94 58 99"
      fill="none" stroke="#131413" stroke-width="4.5" stroke-linecap="round" />
    <path :d="shape.edge" fill="#fff" />
    <path :d="shape.color" fill="#0ea04a" />
    <path data-mark="crown" :data-crown="values.crown" :d="shape.edge" fill="none"
      stroke="#131413" stroke-width="5.2" stroke-linejoin="round" />
    <g v-if="values.fruitTree">
      <ellipse v-for="[x, y] in fruit" :key="x" data-mark="fruit" :cx="x" :cy="y"
        rx="3.9" ry="5.2" fill="#181818" />
    </g>
  </svg>
</template>
