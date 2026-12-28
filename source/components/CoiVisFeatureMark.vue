<script setup lang="ts">
import { computed, useId } from 'vue';
import { coiAttention, coiHand, coiLeaf, coiLiquidLevel, coiMouth, type CoiFeature } from './coivis';

const { feature } = defineProps<{ feature: CoiFeature }>();
const clip = useId();
const hand = computed(() => feature.kind==='sync' ? coiHand(feature.width,feature.value,feature.handLength) : null);
const leaves = computed(() => {
  if (feature.kind!=='preference') return [];
  const width = feature.width;
  return [
    coiLeaf(-feature.value*width,feature.value*width*feature.heightRatios[0]),
    coiLeaf(feature.right*width,feature.right*width*feature.heightRatios[1]),
  ];
});
</script>

<template>
  <g :transform="`translate(${feature.center.join(' ')})`" :data-coi-feature="feature.kind">
    <polygon v-if="feature.kind==='attention'" data-coi-value :points="coiAttention(feature.width,feature.value)" :fill="feature.color" />
    <template v-else-if="feature.kind==='load'">
      <defs><clipPath :id="clip"><circle :r="Math.max(0,feature.width/2-feature.stroke-(feature.liquidInset ?? 0))" /></clipPath></defs>
      <circle :r="feature.width/2-feature.stroke/2" :stroke-width="feature.stroke" :stroke="feature.color" fill="none" />
      <rect data-coi-value :clip-path="`url(#${clip})`" :x="-feature.width/2"
        :y="coiLiquidLevel(feature.width,feature.value)" :width="feature.width" :height="feature.width" :fill="feature.color" />
    </template>
    <g v-else-if="feature.kind==='interest'" :fill="feature.color">
      <circle :cx="-feature.eyeOffset" :cy="feature.eyeY" :r="feature.eyeRadius" />
      <circle :cx="feature.eyeOffset" :cy="feature.eyeY" :r="feature.eyeRadius" />
      <path data-coi-value :d="coiMouth(feature.width,feature.mouthY,feature.value)"
        fill="none" :stroke="feature.color" :stroke-width="feature.stroke" />
    </g>
    <g v-else-if="feature.kind==='preference'" fill="none" :stroke="feature.color"
      stroke-linecap="round" stroke-linejoin="round">
      <g v-for="(leaf,index) in leaves" :key="index">
        <path data-coi-value :d="leaf.outline" :stroke-width="feature.stroke" />
        <path :d="leaf.veins" :stroke-width="feature.stroke*.53" />
      </g>
    </g>
    <g v-else-if="feature.kind==='sync' && hand" :stroke="feature.color" fill="none">
      <circle :r="feature.width/2-feature.stroke/2" :stroke-width="feature.stroke" />
      <line data-coi-value x1="0" y1="0" :x2="hand[0]" :y2="hand[1]" :stroke-width="feature.handStroke ?? feature.stroke*.92" />
    </g>
  </g>
</template>
