<script setup lang="ts">
import { computed } from 'vue';
import { annularPath } from '../_shared/smartadp';
import type { SemiConLensAlternative } from '../_shared/semiconlens';

const props = defineProps<{ data: SemiConLensAlternative }>();
const polar = (radius: number, angle: number) => {
  const rad = angle*Math.PI/180;
  return [radius*Math.cos(rad),radius*Math.sin(rad)];
};
const vertices = computed(() => {
  const data = props.data;
  return data.mode==='radar' ? data.values.map((value,index) => polar(data.radius*value,-90+45*index)) : [];
});
</script>

<template>
  <svg role="img" aria-label="SemiConLens 设计备选" :viewBox="`0 0 ${data.frame.join(' ')}`">
    <g :transform="`translate(${data.center.join(' ')})`">
      <template v-if="data.mode==='paired-arcs'">
        <g v-for="(s,i) in data.sectors" :key="i">
          <path :d="annularPath(0,0,s.outer,s.inner,s.start,s.end)"
            fill="#b0c5e2" data-channel="paired-arc" />
          <line :x2="polar(s.outer-8,(s.start+s.end)/2)[0]" :y2="polar(s.outer-8,(s.start+s.end)/2)[1]"
            stroke="#4772bd" stroke-width="2" stroke-dasharray="6 4" />
        </g>
      </template>
      <template v-else>
        <circle :r="data.radius" fill="#aaa" stroke="#222" stroke-width="2" />
        <circle :r="data.radius*.93" fill="#fbfbfb" />
        <path :d="annularPath(0,0,data.radius*.93,data.radius*.84,180,360)" fill="#b7d7f9" stroke="#222" />
        <path :d="annularPath(0,0,data.radius*.93,data.radius*.84,0,180)" fill="#c3ffc3" stroke="#222" />
        <line v-for="(_,i) in data.values" :key="i" :x2="polar(data.radius*.85,45*i-90)[0]"
          :y2="polar(data.radius*.85,45*i-90)[1]" stroke="#313131" stroke-width="1.3" />
        <polygon :points="vertices.map(point=>point.join(',')).join(' ')" fill="#7ba0ce" fill-opacity=".55"
          stroke="#747474" stroke-width="1.8" data-channel="radar-values" />
        <circle v-for="([x,y],i) in vertices" :key="i" :cx="x" :cy="y" r="4.7"
          :fill="data.solidMarkers[i] ? '#111' : '#f9f9f9'" stroke="#111" stroke-width="1.15"
          data-channel="radar-source" />
      </template>
    </g>
  </svg>
</template>
