<script setup lang="ts">
import { computed } from 'vue';
import { clarityAbove, semicirclePath, type ClarityValues } from './clarity';

const props = withDefaults(defineProps<{ values: ClarityValues; example: boolean; observed?: boolean }>(), {
  observed: undefined,
});
const extent = computed(() => Math.max(props.example ? 126 : 38,
  Math.max(props.values.earlyRadius,props.values.lateRadius)*Math.hypot(1,props.values.shear)+3));
const above = computed(() => clarityAbove(props.values.earlyRadius,props.values.lateRadius,
  props.values.thresholdDb,props.observed));
const lowerColor = computed(() => above.value===props.values.sourceAbove ? props.values.lateColor :
  above.value ? props.values.earlyColor : props.example ? '#f47960' : '#c65b44');
</script>

<template>
  <svg :viewBox="`${-extent} ${-extent} ${2*extent} ${2*extent}`" role="img"
    aria-label="Acoustic clarity C50 glyph" data-clarity-glyph>
    <g :transform="`matrix(1 0 ${values.shear} ${values.flatten} 0 0)`">
      <path :d="semicirclePath(values.lateRadius,false)" :fill="lowerColor"
        :data-clarity-above="above" data-clarity-late />
      <path :d="semicirclePath(values.earlyRadius,true)" :fill="values.earlyColor" data-clarity-early />
    </g>
  </svg>
</template>
