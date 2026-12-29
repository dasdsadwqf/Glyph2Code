<script setup lang="ts">
import { computed, useId } from 'vue';
import { fruitDesigns, textureRing, type QuiltTextureData } from '../_shared/dataquilt';
import apple from './dataquilt-textures/apple.jpg';
import orange from './dataquilt-textures/orange.jpg';
import pear from './dataquilt-textures/pear.jpg';
import peach from './dataquilt-textures/peach.jpg';

const { data } = defineProps<{ data: QuiltTextureData }>();
const clip = useId();
const textures = { apple, orange, pear, peach };
const ring = computed(() => textureRing(data));
const frame = computed(() => {
  const [cx, cy] = data.center;
  const [width, height] = data.frame;
  const r = ring.value.radius;
  const x = Math.min(0, cx-r), y = Math.min(0, cy-r);
  return [x, y, Math.max(width, cx+r)-x, Math.max(height, cy+r)-y];
});
function circle(radius: number) {
  const d = radius*2;
  return `M-${radius} 0a${radius} ${radius} 0 1 0 ${d} 0a${radius} ${radius} 0 1 0 -${d} 0z`;
}
</script>

<template>
  <svg class="dataquilt-texture-glyph" :viewBox="frame.join(' ')" role="img"
    :aria-label="`${fruitDesigns[data.category].name}, Relative display diameter ${data.sizeRatio}`">
    <g v-if="ring.radius > 0" :transform="`translate(${data.center.join(' ')})`">
      <defs>
        <clipPath :id="clip">
          <path data-quilt-ring :d="`${circle(ring.radius)} ${circle(ring.inner)}`" clip-rule="evenodd" />
        </clipPath>
      </defs>
      <image :href="textures[data.category]" :x="-ring.radius" :y="-ring.radius"
        :width="ring.radius*2" :height="ring.radius*2"
        preserveAspectRatio="xMidYMid slice" :clip-path="`url(#${clip})`" />
    </g>
  </svg>
</template>
