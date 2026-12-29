<script lang="ts">
export const coatColors = {
  beige: '#f4e9e6', black: '#554741', tan: '#d79274', gold: '#f3ce63',
  gray: '#a29e9c', pale: '#eaccbf', rust: '#cf6c42', white: '#ffffff',
} as const;
export const leashColors = {
  black: '#030303', blue: '#49549a', green: '#5eb874', purple: '#a86ca4',
  white: '#ffffff', red: '#e63036', yellow: '#efe581',
} as const;
export const dogColorNames = {
  beige: 'Off-white', black: 'Black', tan: 'Brown', gold: 'Golden yellow', gray: 'Gray', pale: 'Light brown', rust: 'Reddish brown',
  white: 'White', blue: 'Blue', green: 'Green', purple: 'Purple', red: 'Red', yellow: 'Yellow',
} as const;
export interface DataInkDog {
  coat: keyof typeof coatColors;
  leash: keyof typeof leashColors;
}
</script>

<script setup lang="ts">
defineProps<{ values: DataInkDog }>();
</script>

<template>
  <svg viewBox="0 0 108 100" role="img" aria-label="DataInk commuter dog glyph" xmlns="http://www.w3.org/2000/svg">
    <g stroke="#171412" stroke-width="3" stroke-linejoin="round">
      <path data-mark="coat" :fill="coatColors[values.coat]"
        d="M10 43 C15 36 32 37 39 29 C44 23 41 14 48 8 C57 0 69 4 78 12 C88 22 90 30 88 44 C95 52 89 64 84 69 C70 83 43 85 22 78 C9 74 4 65 5 55 C5 50 7 45 10 43Z" />
      <path data-mark="coat" :fill="coatColors[values.coat]"
        d="M66 33 C73 26 88 26 95 32 C102 38 105 46 105 58 C105 67 89 71 62 71 C60 70 61 68 62 64 C66 56 66 47 66 33Z" />
      <path fill="#191513" d="M13 46 C22 43 29 47 27 56 C26 61 23 63 17 63 C10 63 8 58 10 52 C11 49 12 47 13 46Z" />
      <ellipse cx="53" cy="33" rx="8" ry="12" fill="#fff" />
      <path data-mark="leash" :fill="leashColors[values.leash]"
        d="M35 86 C51 87 71 83 87 80 C90 82 89 88 85 91 C80 95 51 98 35 97Z" />
    </g>
  </svg>
</template>
