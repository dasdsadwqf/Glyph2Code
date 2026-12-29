<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  variant: 'a1' | 'b1' | 'c1' | 'd1' | 'a2' | 'b2' | 'c2' | 'd2';
  d1: number;
  d2: number;
}>();
const purple = ['#593e76', '#76529e', '#9475b7', '#b39ccc', '#d1c4e0'];
const teal = ['#3e7673', '#529e9a', '#75b7b4', '#9cccca', '#c4e0df'];
const red = '#c00000';
const blue = '#5b9bd5';
const step = (n: number) => Number.isFinite(n) ? Math.round(Math.max(0, Math.min(4, n))) : 0;
const first = computed(() => step(props.d1));
const second = computed(() => step(props.d2));
const width = computed(() => 30 + 10 * first.value);
const height = computed(() => 30 + 10 * second.value);
const radius = computed(() => Math.sqrt(100 + 95 * first.value));
const baseline = computed(() => props.variant === 'd2' ? 90 : 50);
</script>

<template>
  <svg viewBox="0 0 100 100" aria-label="Bivariate glyph" role="img">
    <template v-if="variant === 'c1'">
      <rect x="17" y="20" width="29" height="60" :fill="teal[second]" stroke="#7f7f7f" stroke-width="5"
        data-channel="d2" />
      <rect x="56" y="20" width="29" height="60" :fill="purple[first]" stroke="#7f7f7f" stroke-width="5"
        data-channel="d1" />
    </template>
    <template v-else-if="variant === 'a1' || variant === 'b1' || variant === 'd1'">
      <circle v-if="variant === 'a1'" cx="50" cy="50" r="40" :fill="teal[second]" data-channel="d2" />
      <rect v-else x="10" y="10" width="80" height="80" :fill="teal[second]" data-channel="d2" />
      <circle cx="50" cy="50" :r="variant === 'd1' ? radius : 20"
        :fill="variant === 'd1' ? '#a775df' : purple[first]"
        :stroke="variant === 'a1' ? 'none' : 'white'" :stroke-width="variant === 'd1' ? 1.7 : 7.2"
        data-channel="d1" />
    </template>
    <rect v-else-if="variant === 'a2'" :x="50-width/2" :y="50-height/2" :width="width" :height="height"
      fill="#bdd7ee" :stroke="blue" stroke-width="1.7" data-channel="d1-d2" />
    <template v-else>
      <rect v-if="variant === 'd2'" x="10" y="10" width="80" height="80" fill="none" stroke="#bfbfbf"
        stroke-width="1.7" />
      <line v-if="variant === 'c2' || variant === 'd2'" x1="10" x2="90" y1="50" y2="50"
        stroke="#bfbfbf" stroke-width="1.7" />
      <line :x1="variant === 'b2' ? 50 : 60" :x2="variant === 'b2' ? 50 : 60"
        :y1="variant === 'd2' ? baseline-height : baseline-height/2"
        :y2="variant === 'd2' ? baseline : baseline+height/2"
        :stroke="red" stroke-width="9" data-channel="d2" />
      <line v-if="variant === 'b2'" :x1="50-width/2" :x2="50+width/2" y1="50" y2="50"
        :stroke="blue" stroke-width="9" data-channel="d1" />
      <line v-else x1="40" x2="40" :y1="variant === 'd2' ? baseline-width : baseline-width/2"
        :y2="variant === 'd2' ? baseline : baseline+width/2" :stroke="blue" stroke-width="9" data-channel="d1" />
    </template>
  </svg>
</template>
