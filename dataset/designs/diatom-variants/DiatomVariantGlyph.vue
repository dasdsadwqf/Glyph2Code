<script setup lang="ts">
import { computed } from 'vue';
import { mobilityWave, vertices } from '../_shared/diatom-city';
import { diatomVariantDesign } from './diatom-variant-designs';
import { channelLabels, diatomMark, markPaths, measureLabels, variantSpiral, type Channel,
  type DiatomVariantData, type Measure } from './diatom-variants';

const props=defineProps<{data:DiatomVariantData}>();
const design=computed(() => diatomVariantDesign(props.data));
const printStyle=computed(() => design.value.print);
const marks=computed(() => design.value.marks.map(spec => ({
  ...spec,...diatomMark(spec,props.data.city),
  title:(Object.entries(spec.channels) as [Measure,Channel][]).map(([field,channel]) =>
    `${measureLabels[field]} · ${channelLabels[channel]}`).join(' / '),
})));
const spiral=variantSpiral();
const regions = {
  vertical:'M47 5H101V117H47Z', horizontal:'M13 29H139V94H13Z', square:'M18 9H130V114H18Z',
  triangle:'M30 10L130 59L30 109Z', hex:'M16 61L43 13H105L132 61L105 109H43Z',
  oct:'M23 31L49 8H98L125 31V88L98 114H49L23 88Z',
};
</script>

<template>
  <svg :viewBox="printStyle?.frame ?? (data.figure===3 && (data.sample-1)%4>=2 ? '0 0 148 138' : '0 0 148 122')" preserveAspectRatio="none"
    role="img" aria-label="Diatoms design variant">
    <g data-scaffold :fill="printStyle ? '#f8f6f6' : '#f2f2f2'">
      <circle v-if="design.scaffold==='circle'" cx="74" cy="61" r="51" />
      <polyline v-else-if="design.scaffold==='spiral'" :points="spiral" fill="none" stroke="#f1f1f1" stroke-width="4.1" />
      <path v-else :d="printStyle?.scaffoldPath ?? regions[design.scaffold]" />
    </g>
    <g v-for="(mark,index) in marks" :key="index" :transform="'translate('+mark.x+' '+mark.y+') rotate('+mark.angle+')'"
      :data-diatom-mark="index">
      <title>{{ mark.title }}</title>
      <template v-if="mark.shape==='wave'">
        <polyline :points="mobilityWave([-mark.size,0],[mark.size,0],mark.wave[0],mark.wave[1])"
          fill="none" :stroke="mark.fill" :stroke-opacity="mark.alpha" stroke-width="1.35" />
        <circle :cx="-mark.size" r="4.7" fill="#fbfbfa" :stroke="mark.fill" :stroke-opacity="mark.alpha" stroke-width=".85" />
      </template>
      <template v-else>
        <polygon v-if="mark.shape==='hex' || mark.shape==='star'" :points="vertices(mark.shape==='hex'?6:7,mark.size,mark.shape==='star'?.5:undefined)"
          :fill="mark.fill" :fill-opacity="mark.alpha" stroke="#93918f" stroke-opacity=".46" stroke-width=".8" />
        <path v-else :d="mark.shape === 'cross' && printStyle ? printStyle.crossPath : markPaths[mark.shape]"
          :transform="'scale('+mark.size+')'" vector-effect="non-scaling-stroke"
          :fill="mark.fill" :fill-opacity="mark.alpha" stroke="#93918f"
          :stroke-opacity="printStyle ? .72 : .46" :stroke-width="printStyle ? 1.35 : .8" />
        <circle v-if="mark.pip" :cx="mark.pip[0]*mark.size" :cy="mark.pip[1]*mark.size"
          :r="printStyle ? 8.5 : 4.7" fill="#fbfbfa" stroke="#aeacaa" :stroke-width="printStyle ? 1.25 : .8" />
      </template>
    </g>
  </svg>
</template>
