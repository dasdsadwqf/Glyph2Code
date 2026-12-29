<script setup lang="ts">
import { computed } from 'vue';
import { constructionCurves, tensorPath, type TensorConstructionData } from '../_shared/general-tensor-2d';

const props = defineProps<{ values: TensorConstructionData; sharpenedControls?: [number, number] }>();
const endpoints = computed(() => {
  const { heading,separation,first,second } = props.values;
  const point = (deg: number,length: number): [number,number] => {
    const angle = Number(deg)*Math.PI/180;
    return [Math.cos(angle)*length,Math.sin(angle)*length];
  };
  return [point(heading,first),point(Number(heading)+Number(separation),second)] as const;
});
const paths = computed(() => constructionCurves(
  ...endpoints.value, props.values.mode, props.values.controls, props.sharpenedControls,
));
const reference = computed(() => constructionCurves(...endpoints.value,'ellipse'));
const bound = computed(() => Math.max(1.1,...reference.value.flatMap(points =>
  points.map(([x,y]) => Math.max(Math.abs(x),Math.abs(y))+.08))));
const colors = ['#dc322f','#268bd2'];
</script>

<template>
  <svg :viewBox="`${-bound} ${-bound} ${2*bound} ${2*bound}`"
    role="img" aria-label="Two-dimensional tensor outline construction glyph">
    <g v-if="values.mode !== 'ellipse'" fill="none" stroke-width=".012" stroke-dasharray=".05 .04" opacity=".35">
      <path v-for="(points,index) in reference" :key="index" :d="tensorPath(points,false)"
        :stroke="colors[index%2]" data-construction-reference />
    </g>
    <g fill="none" stroke-width=".025">
      <path v-for="(points,index) in paths" :key="index" :d="tensorPath(points,false)"
        :stroke="colors[index%2]" data-construction-arc />
    </g>
    <line v-for="([x,y],index) in endpoints" :key="index" x1="0" y1="0" :x2="x" :y2="-y"
      stroke="#191919" stroke-width=".015" data-construction-axis />
  </svg>
</template>
