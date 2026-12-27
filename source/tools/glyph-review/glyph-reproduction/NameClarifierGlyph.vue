<script setup lang="ts">
import { computed } from 'vue';
import { indirectRadius, paperBars, vennDisks, type NameClarifierData } from './nameClarifier';

const props = defineProps<{ data: NameClarifierData }>();
const size = computed(() => '0 0 ' + props.data.reference.slice(2).join(' '));
const transform = computed(() => `translate(${props.data.anchor.join(' ')}) scale(${props.data.scale})`);
const bars = computed(() => props.data.mode === 'stack' ? paperBars(props.data.papers, props.data.step) : []);
const disks = computed(() => {
  const d = props.data;
  return d.mode === 'venn' ? vennDisks(d.left, d.right, d.radius, d.separation, d.verticalOffset) : [];
});
</script>

<template>
  <svg :viewBox="size" role="img" aria-label="NameClarifier glyph">
    <g :transform="transform">
      <template v-if="data.mode === 'stack'">
        <rect v-for="(bar,index) in bars" :key="index" data-paper-bar="" x="0" :y="bar.y"
          :width="data.width" :height="data.height" :fill="bar.fill" :fill-opacity="bar.opacity" />
        <rect v-if="bars.length" :x="-data.inset" :y="-data.topInset"
          :width="data.width + 2 * data.inset"
          :height="(bars.length - 1) * data.step + data.height + data.topInset + data.bottomInset"
          fill="none" stroke="#222" :stroke-width="data.border" />
      </template>
      <template v-else-if="data.mode === 'venn'">
        <g v-for="(disk,index) in disks" :key="index" :opacity="disk.opacity" data-evidence-disk="">
          <circle :cx="disk.x" :cy="disk.y" :r="disk.radius" :fill="data.color" />
        </g>
        <circle v-for="(disk,index) in disks" :key="index" :cx="disk.x" :cy="disk.y" :r="disk.radius"
          fill="none" stroke="white" :stroke-width="data.outline" />
      </template>
      <circle v-else data-indirect-circle="" cx="0" cy="0" :r="indirectRadius(data.relativeSize)" fill="#377f44" />
    </g>
  </svg>
</template>
