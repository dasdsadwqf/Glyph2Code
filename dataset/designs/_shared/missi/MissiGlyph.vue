<script lang="ts">
export type MissiStyle = 'standard' | 'early' | 'study';
</script>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  style: MissiStyle;
  aspect: number;
  selected: boolean;
  missing: number;
  joint: number;
  recorded: readonly number[];
  conditional: readonly number[];
}>();
const width = computed(() => Math.max(.2,Math.min(.9,props.aspect))*100);
const normalized = (v: number) => Number.isFinite(v) ? Math.max(0,Math.min(1,v)) : 0;
const amount = computed(() => normalized(props.missing));
const shared = computed(() => props.selected ? 0 : Math.min(amount.value,normalized(props.joint)));
const colors = computed(() => props.style==='study'
  ? {gray:'#aaa',red:'#966482',blue:'#b4b4d2',joint:'#a58caa',frame:'#b4b4d2'}
  : {gray:props.style==='early'?'#bfbfbf':'#969696', red:'#960f0f', blue:'#7d8cc8',
    joint:props.style==='early'?'#960f0f':'#8b435b',frame:props.style==='early'?'#7d8cc8':'#969696'});
const blockX = computed(() => props.style==='standard' ? width.value/2 : 0);
const histogramHeight = computed(() => props.style==='standard' ? 100 : 100*(1-amount.value));

function histogram(values: readonly number[], sign: number) {
  if (!values.length) return '';
  const axis = width.value/2;
  const binHeight = histogramHeight.value/values.length;
  const points = values.map((value,i) => {
    const x = axis*(1+sign*normalized(value));
    const bottom = histogramHeight.value-i*binHeight;
    return `L${x} ${bottom} L${x} ${bottom-binHeight}`;
  });
  return `M${axis} ${histogramHeight.value} ${points.join(' ')} L${axis} 0Z`;
}
</script>

<template>
  <svg :viewBox="`-3 -3 ${width+6} 106`" role="img" aria-label="MissiG missingness pattern glyph">
    <rect :width="width" height="100" fill="#fff" />
    <rect :x="blockX" :y="100*(1-amount)" :width="width-blockX" :height="100*amount"
      :fill="selected ? colors.red : colors.blue" data-missig="missing" />
    <rect :x="blockX" :y="100*(1-shared)" :width="width-blockX" :height="100*shared"
      :fill="colors.joint" data-missig="joint" />
    <path :d="histogram(recorded,-1)" :fill="colors.gray" stroke="#222" stroke-width=".35" data-missig="recorded" />
    <path :d="histogram(conditional,1)" :fill="colors.red" stroke="#222" stroke-width=".35" data-missig="conditional" />
    <rect :width="width" height="100" :rx="style==='early' ? 0 : 2" fill="none"
      :stroke="selected ? colors.red : colors.frame" stroke-width="2" />
  </svg>
</template>
