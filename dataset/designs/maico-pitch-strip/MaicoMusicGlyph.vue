<script setup lang="ts">
import { computed } from 'vue';
import { intervalColor, type MaicoMusic } from '../_shared/maico-music';

const props = defineProps<{ data: MaicoMusic; topShift: number; autoExtent?: boolean }>();
const voiceColors = ['#4e79a7','#f28e2c','#e15759'];
const voices = computed(() => props.data.mode === 'voice-lines'
  ? props.data.voices.map((voice,i) => voice.map(p => p+(i===2 ? props.topShift : 0))) : []);
const scale = computed(() => props.data.mode === 'voice-lines' ? 84/props.data.pitchMax : 1);
const pitchY = (pitch: number) => 100-pitch*scale.value;
const viewBox = computed(() => {
  if (!props.autoExtent || props.data.mode !== 'voice-lines') return '0 0 100 100';
  const yPositions = voices.value.flat().map(pitchY);
  const padding = .2;
  const top = Math.min(0, ...yPositions)-padding;
  const bottom = Math.max(100, ...yPositions)+padding;
  return `${-padding} ${top} ${100+2*padding} ${bottom-top}`;
});
const lines = computed(() => {
  if (props.data.mode !== 'voice-lines') return [];
  return voices.value.map(voice => voice.map((pitch,i) =>
    `${100*i/(voice.length-1)},${pitchY(pitch)}`).join(' '));
});
const intervals = computed(() => {
  if (props.data.mode !== 'voice-lines') return [];
  return props.data.intervals.flatMap((band,i) => band.flatMap((distance,j) => distance!=null ? [{
    x: 100*j/band.length, y: (1-i)*7, width: 100/band.length+.03,
    color: intervalColor(0, distance+(i===1 ? props.topShift : 0)),
  }] : []));
});
</script>

<template>
  <svg :viewBox="viewBox" role="img" aria-label="MAICO pitch series glyph">
    <rect width="100" height="100" fill="white" />
    <template v-if="data.mode==='pitch-strip'">
      <rect v-for="([pitch,start,end],i) in data.bands" :key="i" :x="100*start"
        :width="100*Math.max(0,end-start)" height="100" :fill="data.palette[pitch]" data-channel="pitch-band" />
    </template>
    <template v-else>
      <rect v-for="(band,i) in intervals" :key="i" :x="band.x" :y="band.y" :width="band.width"
        height="7" :fill="band.color" data-channel="voice-interval" />
      <polyline v-for="(line,i) in lines" :key="i" :points="line" fill="none" :stroke="voiceColors[i]"
        stroke-width=".32" stroke-linejoin="round" data-channel="voice-path" />
    </template>
  </svg>
</template>
