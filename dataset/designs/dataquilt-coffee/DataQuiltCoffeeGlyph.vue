<script setup lang="ts">
import { computed, useId } from 'vue';
import { coffeeDesigns, cupEncoding, type QuiltCoffeeData } from '../_shared/dataquilt';
import leaf from './dataquilt-coffee/leaf.jpg';
import foam from './dataquilt-coffee/foam.jpg';
import heart from './dataquilt-coffee/heart.jpg';
import black from './dataquilt-coffee/black.jpg';
import residue from './dataquilt-coffee/residue.jpg';

const { data } = defineProps<{ data: QuiltCoffeeData }>();
const faces = { leaf, foam, heart, black, residue };
const clip = useId();
const gloss = useId();
const cup = computed(() => cupEncoding(data));
const face = computed(() => coffeeDesigns[data.category]);
const frame = computed(() => {
  const [width, height] = data.frame;
  const [cx, cy] = data.center;
  const { radius, handleDegrees } = cup.value;
  const angle = handleDegrees*Math.PI/180;
  const hx = cx+Math.cos(angle)*radius*data.handleReach;
  const hy = cy+Math.sin(angle)*radius*data.handleReach;
  const margin = radius*face.value.handleWidth*.34;
  const x = Math.min(0,cx-radius,hx-margin);
  const y = Math.min(0,cy-radius,hy-margin);
  return [x,y,Math.max(width,cx+radius,hx+margin)-x,Math.max(height,cy+radius,hy+margin)-y];
});
</script>

<template>
  <svg class="dataquilt-coffee-glyph" :viewBox="frame.join(' ')" role="img"
    :aria-label="`${face.name}, Relative cup diameter ${data.relativeDiameter}, Handle direction ${cup.handleDegrees} degrees`">
    <defs>
      <clipPath :id="clip"><circle data-quilt-cup-rim :r="cup.radius" /></clipPath>
      <linearGradient :id="gloss" x1="0%" x2="0%" y1="0%" y2="100%">
        <stop offset="0" :stop-color="face.highlight" />
        <stop offset=".35" :stop-color="face.handle" />
        <stop offset=".75" :stop-color="face.handle" />
        <stop offset="1" :stop-color="face.highlight" />
      </linearGradient>
    </defs>
    <g v-if="cup.radius>0" :transform="`translate(${data.center.join(' ')})`">
      <g data-quilt-cup-handle :transform="`rotate(${cup.handleDegrees}) scale(${cup.radius})`">
        <rect x=".87" :y="-face.handleWidth/2" :width="data.handleReach-.87" :height="face.handleWidth"
          rx=".085" :fill="`url(#${gloss})`" :stroke="face.highlight" stroke-opacity=".55" stroke-width=".045" />
      </g>
      <g data-quilt-cup-face :transform="`rotate(${cup.handleDegrees-face.sourceDegrees})`">
        <image :href="faces[data.category]" :x="-cup.radius" :y="-cup.radius"
          :width="cup.radius*2" :height="cup.radius*2" :clip-path="`url(#${clip})`" />
      </g>
    </g>
  </svg>
</template>
