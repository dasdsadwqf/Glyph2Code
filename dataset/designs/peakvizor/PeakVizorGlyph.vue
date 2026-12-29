<script setup lang="ts">
import { computed } from 'vue';
import { peakGeometry, type PeakVizorData } from './peakvizor';

const props = defineProps<{ data: PeakVizorData }>();
const g = computed(() => peakGeometry(props.data));
const frame = computed(() => [
  Math.max(props.data.frame[0],g.value.releaseX+props.data.knob[0]/2+2),
  Math.max(props.data.frame[1],g.value.onsetY+props.data.knob[1]/2+2),
]);
const edge = computed(() => Math.min(1.35,props.data.knob[0]*.235));
</script>

<template>
  <svg class="peakvizor-glyph" :viewBox="`0 0 ${frame.join(' ')}`" role="img" aria-label="PeakVizor click peak">
    <rect width="100%" height="100%" fill="white" />
    <rect v-for="(band,index) in g.bars" :key="index" class="peakvizor-band"
      :x="band.x" :y="g.y" :width="band.width" :height="data.clicks" :fill="band.color" />
    <rect :x="g.x" :y="g.y" :width="data.duration" :height="data.clicks"
      fill="none" stroke="#373737" :stroke-width="edge" />
    <line class="peakvizor-anomaly" :x1="g.x" :x2="g.right" :y1="g.anomalyY" :y2="g.anomalyY"
      stroke="#121212" :stroke-width="edge*1.55" />
    <g stroke="#4e4e4e" :stroke-width="edge*1.45">
      <line :x1="g.x" :x2="g.right" :y1="g.onsetY" :y2="g.onsetY" />
      <line :x1="g.releaseX" :x2="g.releaseX" :y1="g.y" :y2="g.bottom" />
    </g>
    <g fill="#3131f2">
      <rect class="peakvizor-onset" :x="g.onsetX-data.knob[0]/2" :y="g.onsetY-data.knob[1]/2"
        :width="data.knob[0]" :height="data.knob[1]" />
      <rect class="peakvizor-release" :x="g.releaseX-data.knob[0]/2" :y="g.releaseY-data.knob[1]/2"
        :width="data.knob[0]" :height="data.knob[1]" />
    </g>
  </svg>
</template>
