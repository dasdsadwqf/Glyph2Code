<script setup lang="ts">
import { computed, useId } from 'vue';
import { symmetricGeometry, type SymmetricShape } from './symmetric-tensor';

const props = defineProps<{
  shape: SymmetricShape;
  lambda1: number;
  lambda2: number;
  exponent?: number;
}>();
const geometry = computed(() => symmetricGeometry(props.shape, props.lambda1, props.lambda2, props.exponent));
const panelHeight = computed(() => props.shape === 'dupin' || props.shape === 'implicit' ? 170 : 190);
const id = useId();
</script>

<template>
  <svg viewBox="-100 -95 200 190" role="img" aria-label="Two-dimensional symmetric tensor glyph" data-symmetric-tensor>
    <defs>
      <clipPath :id="`${id}-panel`"><rect x="-100" :y="-panelHeight/2" width="200" :height="panelHeight" /></clipPath>
      <clipPath :id="`${id}-body`"><path :d="geometry.body" /></clipPath>
    </defs>
    <g :clip-path="`url(#${id}-panel)`">
      <path v-if="geometry.body" :d="geometry.body" :fill="geometry.fill" data-tensor-body />
      <path v-if="geometry.positiveCone" :d="geometry.positiveCone" fill="#ffa98b"
        :clip-path="`url(#${id}-body)`" />
      <path v-if="geometry.body" :d="geometry.body" fill="none" stroke="#414141" stroke-width="2" />
      <path v-if="geometry.positive" :d="geometry.positive" fill="none" stroke="#f3987b" stroke-width="2.4" data-conic-positive />
      <path v-if="geometry.negative" :d="geometry.negative" fill="none" stroke="#537dff" stroke-width="2.4" data-conic-negative />
      <path v-if="geometry.line" :d="geometry.line" stroke="#414141" stroke-width="2.75" data-tensor-line />
      <path v-if="geometry.axes" :d="geometry.axes" stroke="#414141" stroke-width="1.8" />
    </g>
  </svg>
</template>
