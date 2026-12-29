<script setup lang="ts">
import { computed } from 'vue';
import { orderabilityEncoding, orderabilityRadius as radius, starPoints, texturePath, type OrderabilityChannel } from './orderability';

const props = defineProps<{ channel: OrderabilityChannel; value: number }>();
const encoding = computed(() => orderabilityEncoding(props.value));
const gray = computed(() => `rgb(${Array(3).fill(encoding.value.gray).join(',')})`);
const hue = computed(() => `rgb(${encoding.value.rgb.join(',')})`);
</script>

<template>
  <svg viewBox="-8 -8 16 16" role="img" aria-label="Visual channel ranking experiment glyph" data-orderability>
    <g stroke="#000" stroke-width=".2994" fill="#fff">
      <circle v-if="channel === 'value'" :r="radius" :fill="gray" />
      <circle v-else-if="channel === 'size'" :r="encoding.radius" fill="#a4a4a4" />
      <circle v-else-if="channel === 'hue'" :r="radius" :fill="hue" />
      <template v-else-if="channel === 'texture'">
        <circle :r="radius" />
        <path :d="texturePath(encoding.lines)" fill="none" />
      </template>
      <line v-else-if="channel === 'orientation'" :x1="-radius" :x2="radius" y1="0" y2="0"
        stroke-width=".8981" :transform="`rotate(${encoding.angle})`" />
      <polygon v-else :points="starPoints(encoding.spikes)" />
    </g>
  </svg>
</template>
