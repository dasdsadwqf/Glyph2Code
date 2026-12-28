<script setup lang="ts">
import { computed } from 'vue';
import { dropEncoding, hexagonEncoding, mobilityWave, regionColors, scoreRotation, vertices, waveAmplitude,
  type CityDiatom } from '../_shared/diatom-city';

const props = defineProps<{ data: CityDiatom }>();
const region = computed(() => regionColors[props.data.region]);
const drop = computed(() => dropEncoding(props.data));
const hex = computed(() => hexagonEncoding(props.data));
const stars = computed(() => [
  { channel: 'transit', x: 66.4, y: 50.5, size: 19.2, fill: '#8c564b', score: props.data.transit },
  { channel: 'bike', x: 55, y: 69.9, size: 18, fill: '#9467bd', score: props.data.bike },
  { channel: 'walk', x: 99.3, y: 69.8, size: 18.1, fill: '#e377c2', score: props.data.walk },
]);
const waves = computed(() => [
  { channel: 'walk', anchor: [31,35], start: [30.1,34.6] as const, end: [62.5,63.2] as const,
    fill: '#e377c2', amplitude: waveAmplitude(props.data.walk), cycles: .88 },
  { channel: 'transit', anchor: [88.5,102], start: [89.6,101.5] as const, end: [70.6,73.7] as const,
    fill: '#8c564b', amplitude: waveAmplitude(props.data.transit,3,12.4), cycles: .95 },
  { channel: 'bike', anchor: [66.2,49.8], start: [65.7,49.1] as const, end: [68.3,64.6] as const,
    fill: '#9467bd', amplitude: waveAmplitude(props.data.bike,3.9,12), cycles: .87 },
]);
</script>

<template>
  <svg viewBox="0 0 140 140" role="img" :aria-label="`Diatoms ${data.name}`">
    <g v-if="data.variant === 'stars'">
      <path d="M42 21 L122 70 L42 118 Z" fill="#f3f3f3" />
      <g :transform="`translate(66.4 88.7) rotate(${hex.angle})`" data-mark="region">
        <polygon :points="vertices(6,19.5)" :fill="region" :fill-opacity="hex.opacity" stroke="#aaa" stroke-width=".85" />
        <circle cy="-12.6" r="4.7" fill="#f4f4f4" stroke="#aaa" stroke-width=".85" />
      </g>
      <g v-for="star in stars" :key="star.channel" :data-mark="star.channel"
        :transform="`translate(${star.x} ${star.y}) rotate(${scoreRotation(star.score)})`">
        <polygon :points="vertices(7,star.size,.5)" :fill="star.fill" fill-opacity=".5" stroke="#aaa" stroke-width=".85" />
        <circle cx="5.6" r="4.6" fill="#f4f4f4" stroke="#aaa" stroke-width=".85" />
      </g>
    </g>
    <g v-else>
      <path d="M31 35 C54 14 86 12 105 37 C130 70 101 117 66 106 C40 98 28 77 43 57
        C54 38 76 38 87 53 C100 70 91 89 75 85 C66 83 61 77 64 70
        C69 63 74 69 73 73 C76 74 79 68 74 63 C68 56 60 57 54 66
        C48 78 58 92 68 97 C92 107 118 78 110 56 C98 22 59 12 31 35 Z" fill="#f3f3f3" />
      <g v-for="wave in waves" :key="wave.channel" :data-mark="wave.channel">
        <polyline :points="mobilityWave(wave.start,wave.end,wave.amplitude,wave.cycles)" fill="none"
          :stroke="wave.fill" stroke-opacity=".43" stroke-width="1.4" />
        <circle :cx="wave.anchor[0]" :cy="wave.anchor[1]" r="4.4" fill="#fafafa"
          :stroke="wave.fill" stroke-opacity=".43" stroke-width=".9" />
      </g>
      <g data-mark="region" :transform="`translate(69.9 69.9) rotate(${drop.angle}) scale(${drop.radius})`">
        <path d="M1.52 0 C.5 .03 -.19 1 -1.04 1 C-1.64 1 -1.88 .58 -1.88 0
          C-1.88 -.58 -1.64 -1 -1.04 -1 C-.19 -1 .5 -.03 1.52 0 Z"
          :fill="region" fill-opacity=".5" stroke="#999" stroke-width=".14" />
        <circle cx="-1.12" r=".38" fill="#f4f4f4" stroke="#aaa" stroke-width=".10" />
      </g>
    </g>
  </svg>
</template>
