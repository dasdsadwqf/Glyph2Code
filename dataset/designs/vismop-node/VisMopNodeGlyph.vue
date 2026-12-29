<script setup lang="ts">
import { computed, useId } from 'vue';
import { regulationColor, type VisMopNodeData } from '../_shared/vismop';

const props = defineProps<{ data: VisMopNodeData }>();
const maskId = useId();
const complex = computed(() => {
  const [l,t,w,h] = props.data.body;
  const [dx,dy] = props.data.corner;
  const r = l+w;
  const b = t+h;
  return [[l+dx,t],[r-dx,t],[r,t+dy],[r,b-dy],[r-dx,b],[l+dx,b],[l,b-dy],[l,t+dy]]
    .map(point => point.join(',')).join(' ');
});
const slices = computed(() => {
  const [l,t,w,h] = props.data.body;
  return props.data.values.map((value,i) => ({ x: l+i*w/props.data.values.length, y:t,
    width:w/props.data.values.length, height:h, color:value===null ? '#d2d2d2' : regulationColor(value) }));
});
</script>

<template>
  <svg role="img" aria-label="visMOP entity regulation" :viewBox="`0 0 ${data.frame.join(' ')}`">
    <defs>
      <ellipse v-if="data.variant === 'metabolite'" :id="`${maskId}-shape`"
        :cx="data.body[0]+data.body[2]/2" :cy="data.body[1]+data.body[3]/2"
        :rx="data.body[2]/2" :ry="data.body[3]/2" />
      <rect v-else-if="data.variant === 'protein'" :id="`${maskId}-shape`"
        :x="data.body[0]" :y="data.body[1]" :width="data.body[2]" :height="data.body[3]" :rx="data.corner[0]" />
      <polygon v-else :id="`${maskId}-shape`" :points="complex" />
      <clipPath :id="maskId"><use :href="`#${maskId}-shape`" /></clipPath>
    </defs>
    <g :clip-path="`url(#${maskId})`">
      <rect v-for="(slice,index) in slices" :key="index" v-bind="slice" :fill="slice.color" data-vismop-node-color />
    </g>
    <use :href="`#${maskId}-shape`" fill="none" stroke="#404040" stroke-width="1.25" />
    <rect v-if="data.doubleOutline" :x="data.body[0]+4" :y="data.body[1]+4"
      :width="data.body[2]-8" :height="data.body[3]-8" rx="4" fill="none" stroke="#404040" stroke-width="1.1" />
    <text v-for="(line,i) in data.label" :key="i" :x="data.body[0]+data.body[2]/2"
      :y="data.body[1]+data.body[3]/2+(i-(data.label.length-1)/2)*data.fontSize*1.06"
      text-anchor="middle" dominant-baseline="central" font-family="Arial, sans-serif" :font-size="data.fontSize"
      fill="#191919" stroke="#fff" stroke-width="4" paint-order="stroke">{{ line }}</text>
  </svg>
</template>
