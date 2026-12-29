<script setup lang="ts">
import { computed } from 'vue';
import { clusterBand, clusterPoints, type PersistentRadarData } from './persistentRadar';

const props=defineProps<{data:PersistentRadarData}>();
const spokes=computed(() => clusterPoints(props.data.central[0].map(()=>1),40));
</script>

<template>
  <svg viewBox="-43 -43 86 86" role="img" aria-label="Persistent homology cluster glyph">
    <rect x="-43" y="-43" width="86" height="86" fill="#303030" />
    <circle r="40" :fill="data.color" data-cluster-color />
    <path v-if="data.band" :d="clusterBand(data.band.minimum,data.band.maximum)" fill="#aeaeae" fill-rule="evenodd" data-cluster-band />
    <line v-for="([x,y],i) in spokes" :key="i" :x2="x" :y2="y" stroke="#fbfbfb" stroke-width="1.03" />
    <polygon v-for="(profile,i) in data.central" :key="i" :data-cluster-contour="i"
      :points="clusterPoints(profile,40).map(point=>point.join(',')).join(' ')" fill="none"
      :stroke="i?'#f4f4f4':'white'" stroke-width="1.65" stroke-linejoin="round" />
  </svg>
</template>
