<script setup lang="ts">
import { computed, useId } from 'vue';
import { rocketFlame, type QuiltRocketData } from '../dataquilt';

const { data } = defineProps<{ data: QuiltRocketData }>();
const flame = computed(() => rocketFlame(data));
const top = computed(() => Math.min(0, flame.value.startY - data.bodyHeight - .2));
const scale = computed(() => data.bodyWidth / 80);
const clip = useId();
</script>

<template>
  <svg class="dataquilt-rocket-glyph" :viewBox="`0 ${top} ${data.frame[0]} ${data.frame[1]-top}`"
    role="img" :aria-label="`${data.planet} Distance to Sun ${data.distanceAu} AU`">
    <defs>
      <clipPath :id="clip">
        <rect :x="-data.bodyWidth/2" y="0" :width="data.bodyWidth" :height="flame.length" />
      </clipPath>
    </defs>
    <g :transform="`translate(${data.centerX} ${flame.startY})`">
      <g data-quilt-body :transform="`scale(${scale} ${data.bodyHeight/112}) translate(0 -112)`"
        stroke="#222845" stroke-width="2.7" stroke-linejoin="round">
        <path d="M-36 66Q-57 77-47 104L-31 85M36 66Q57 77 47 104L31 85" fill="#d63535" />
        <path d="M0 1C-23 13-41 37-40 62Q-40 87-28 106Q0 114 28 106Q40 87 40 62C41 37 23 13 0 1Z"
          fill="#fdfcfa" />
        <path d="M0 1Q-10 7-18 16Q0 24 18 16Q10 7 0 1Z" fill="#d63535" />
        <circle cy="50" r="22" fill="#9ba9c2" />
        <circle cy="50" r="17.5" fill="#1e3e74" />
        <circle cx="6" cy="44" r="4" fill="#1487b5" stroke="none" />
        <path d="M-40 67Q0 88 40 67L39 74Q0 95-39 74Z" fill="#d63535" />
        <circle cx="-16" cy="99" r="2.9" fill="#6680ac" />
        <circle cy="101" r="2.9" fill="#6680ac" />
        <circle cx="16" cy="99" r="2.9" fill="#6680ac" />
      </g>
      <g v-if="data.mode === 'stretch' && flame.length > 0" data-quilt-stretch
        stroke="#262c45" stroke-linejoin="round" :stroke-width="scale*2.3">
        <path :d="`M${-12*scale} 0H${12*scale}L${15*scale} ${flame.length-flame.tipHeight}
          Q${18*scale} ${flame.length-flame.tipHeight*.55} ${13*scale} ${flame.length-flame.tipHeight*.13}
          L${9*scale} ${flame.length-flame.tipHeight*.47}
          Q${6*scale} ${flame.length-flame.tipHeight*.1} 0 ${flame.length}
          Q${-6*scale} ${flame.length-flame.tipHeight*.1} ${-9*scale} ${flame.length-flame.tipHeight*.47}
          L${-13*scale} ${flame.length-flame.tipHeight*.13}
          Q${-18*scale} ${flame.length-flame.tipHeight*.55} ${-15*scale} ${flame.length-flame.tipHeight}Z`"
          fill="#ffce4b" />
        <path :d="`M${-6*scale} 0H${6*scale}L${7*scale} ${flame.length-flame.tipHeight*.88}
          Q0 ${flame.length-flame.tipHeight*.16} ${-7*scale} ${flame.length-flame.tipHeight*.88}Z`" fill="#ff9f2d" />
      </g>
      <g v-else-if="data.mode === 'repeat'" :clip-path="`url(#${clip})`">
        <g v-for="tile in flame.tiles" :key="tile.offset" data-quilt-repeat
          :transform="`translate(0 ${tile.offset}) scale(${scale} ${flame.tileHeight/29})`"
          stroke="#262c45" stroke-width="2.2" stroke-linejoin="round">
          <path d="M0 1C-12-1-19 8-13 23L-9 16Q-6 26 0 29Q6 26 9 16L13 23C19 8 12-1 0 1Z" fill="#ffce4b" />
          <path d="M0 1Q-12 9 0 18Q12 9 0 1Z" fill="#ff9f2d" />
        </g>
      </g>
    </g>
  </svg>
</template>
