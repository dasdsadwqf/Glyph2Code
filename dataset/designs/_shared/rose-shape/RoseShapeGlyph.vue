<script setup lang="ts">
import { computed, useId } from 'vue';
import { roseScanClip, roseShapePaths, type RoseShapeValues } from './roseshapes';

const props = defineProps<{ values: RoseShapeValues }>();
const paths = computed(() => roseShapePaths(props.values));
const limit = computed(() => Math.max(90,props.values.radius*Math.max(1,Math.abs(2*props.values.a-1))+8));
const scan = computed(() => props.values.scan);
const innerLayer = computed(() => scan.value?.fillRule === 'figure-5' ? 1 : Math.round(scan.value?.depth ?? 2) - 1);
const scanClipId = useId();
</script>

<template>
  <svg :viewBox="`${-limit} ${-limit} ${limit*2} ${limit*2}`" role="img"
    aria-label="RoseShape polar glyph" data-rose-shape>
    <template v-if="scan">
      <defs v-if="scan.turns < 1">
        <clipPath :id="scanClipId"><path :d="roseScanClip(scan.turns,limit)" /></clipPath>
      </defs>
      <g data-rose-scan :clip-path="scan.turns < 1 ? `url(#${scanClipId})` : undefined">
        <path v-if="paths.layers[0]" :d="paths.layers[0]" fill="#d7181d" data-rose-layer />
        <path v-if="paths.layers[innerLayer]" :d="paths.layers[innerLayer]"
          fill="#fdae61" data-rose-layer />
      </g>
    </template>
    <template v-else>
      <path v-for="(layer,i) in paths.layers" :key="i" :d="layer" fill="#f00"
        :fill-opacity="Math.min(1,values.alpha)" data-rose-layer />
    </template>
    <path v-if="paths.outline" :d="paths.outline" fill="none" stroke="#202020" stroke-width="1.25" data-rose-outline />
  </svg>
</template>
