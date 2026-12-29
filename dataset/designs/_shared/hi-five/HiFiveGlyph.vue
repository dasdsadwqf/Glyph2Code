<script setup lang="ts">
import { computed, useId } from 'vue';
import { projectedPole, projectedResidual, type HifiveData } from './hifive';

const props = defineProps<{ data: HifiveData }>();
const id = useId();
const pole = computed(() => projectedPole(props.data));
const residual = computed(() => projectedResidual(props.data.lobes));
const viewBox = computed(() => `0 0 ${props.data.size.join(' ')}`);

function shade(hex: string, strength: number) {
  const color = Number.parseInt(hex.slice(1), 16);
  const base = strength >= 0 ? 255 : 0;
  return `rgb(${[16, 8, 0].map(offset => {
    const value = (color >> offset) & 255;
    return Math.round(value + (base - value) * Math.abs(strength));
  }).join(',')})`;
}
</script>

<template>
  <svg :viewBox="viewBox" role="img" aria-label="HiFiVE projection glyph" class="hifive-glyph">
    <defs>
      <linearGradient v-for="(color, index) in data.colors" :id="`${id}-pole-${index}`"
        :key="index" x1="0" x2="0" y1="0" y2="1">
        <stop offset="0" :stop-color="shade(color, -.65)" />
        <stop offset=".52" :stop-color="shade(color, .19)" />
        <stop offset="1" :stop-color="shade(color, -.67)" />
      </linearGradient>
      <radialGradient :id="`${id}-tensor`" r="50%">
        <stop offset=".60" :stop-color="data.colors[0]" />
        <stop offset=".87" :stop-color="shade(data.colors[0], -.13)" />
        <stop offset="1" :stop-color="shade(data.colors[0], -.8)" />
      </radialGradient>
      <radialGradient :id="`${id}-residual`" cx=".5" cy=".49" r=".64">
        <stop offset=".04" stop-color="#ddd" />
        <stop offset=".50" stop-color="#c5c5c5" />
        <stop offset="1" stop-color="#646464" />
      </radialGradient>
    </defs>
    <g :transform="`translate(${data.center.join(' ')})`">
      <g :transform="`rotate(${data.axisAngle})`" data-channel="axis">
        <ellipse v-if="data.mode === 'tensor'" :rx="Math.max(0, data.axisLength)"
          :ry="Math.max(0, data.axisWidth)" :fill="`url(#${id}-tensor)`" data-channel="pole" />
        <template v-else>
          <g v-for="(_, index) in data.colors" :key="index" :transform="index === 1 ? 'rotate(180)' : undefined">
            <path :d="pole" :fill="`url(#${id}-pole-${index})`" data-channel="pole" />
            <path v-if="data.mode === 'double-cone' && data.axisWidth > 0 && data.axisLength > 0"
              :d="`M 0 0 L ${data.axisLength * data.knee} ${-data.axisWidth}
                Q ${data.axisLength * data.knee * 1.2} 0 ${data.axisLength * data.knee} ${data.axisWidth} Z`"
              fill="#09051c" opacity=".18" />
          </g>
        </template>
      </g>
      <path v-if="residual" :d="residual" :fill="`url(#${id}-residual)`" data-channel="residual" />
    </g>
  </svg>
</template>

<style scoped>
.hifive-glyph { display: block; width: 100%; height: 100%; }
</style>
