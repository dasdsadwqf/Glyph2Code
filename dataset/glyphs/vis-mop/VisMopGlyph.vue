<script setup lang="ts">
import { computed, useId } from 'vue';
import { annularPath, polar } from '../_shared/smartadp';
import { measurementLayout, regulationColor, type VisMopData } from '../_shared/vismop';

const props = defineProps<{ data: VisMopData }>();
const prefix = useId();
const layout = computed(() => measurementLayout(props.data.sectors, props.data.gap));
const total = computed(() => props.data.sectors.reduce((sum, sector) => sum + sector.total, 0));

function arc(radius: number, start: number, end: number) {
  const first = polar(0, 0, radius, start);
  const last = polar(0, 0, radius, end);
  return `M ${first.x} ${first.y} A ${radius} ${radius} 0 ${end-start > 180 ? 1 : 0} 1 ${last.x} ${last.y}`;
}
</script>

<template>
  <svg role="img" aria-label="visMOP 路径调控" :viewBox="`0 0 ${data.frame.join(' ')}`">
    <g :transform="`translate(${data.center.join(' ')})`">
      <circle v-if="data.frameRadius" :r="data.frameRadius" :fill="data.frameColor" />
      <template v-for="(sector, index) in layout" :key="sector.title">
        <path v-if="data.mode === 'average'"
          :d="annularPath(0, 0, data.radius, data.innerRadius, sector.start, sector.end)"
          :fill="regulationColor(sector.average)" stroke="#404040" :stroke-width="data.strokeWidth" data-vismop-average />
        <template v-else>
          <path :d="annularPath(0, 0, data.splitRadius, data.innerRadius, sector.start, sector.end)"
            fill="#c2c2c2" />
          <path v-if="sector.fraction > 0"
            :d="annularPath(0, 0, data.splitRadius, data.innerRadius, sector.start, sector.coverageEnd)"
            fill="#808080" data-vismop-coverage />
          <path v-if="!sector.values.length"
            :d="annularPath(0, 0, data.radius, data.splitRadius, sector.start, sector.end)"
            :fill="regulationColor(null)" data-vismop-missing />
          <path v-for="(value, i) in sector.values" :key="i"
            :d="annularPath(0, 0, data.radius, data.splitRadius,
              sector.start + i * (sector.end - sector.start) / sector.values.length,
              sector.start + (i + 1) * (sector.end - sector.start) / sector.values.length)"
            :fill="regulationColor(value)" data-vismop-value />
          <path :d="annularPath(0, 0, data.radius, data.innerRadius, sector.start, sector.end)"
            fill="none" stroke="#404040" :stroke-width="data.strokeWidth" />
          <path :d="arc(data.splitRadius, sector.start, sector.end)" fill="none"
            stroke="#404040" :stroke-width="data.strokeWidth" />
        </template>
        <template v-if="data.showLabels">
          <defs>
            <path :id="`${prefix}-outer-${index}`" :d="arc(data.radius*1.075, sector.start-9, sector.end+9)" />
            <path :id="`${prefix}-inner-${index}`" :d="arc(data.radius*.52, sector.start-3, sector.end+3)" />
          </defs>
          <g font-family="Arial, sans-serif" :font-size="data.radius*.196" fill="#080808" text-anchor="middle">
            <text><textPath :href="`#${prefix}-outer-${index}`" startOffset="50%">− → {{ sector.title }} → +</textPath></text>
            <text><textPath :href="`#${prefix}-inner-${index}`" startOffset="50%">{{ sector.measured }} of {{ sector.total }}</textPath></text>
          </g>
        </template>
      </template>
      <text v-if="data.showLabels" font-family="Arial, sans-serif" :font-size="data.radius*.194"
        fill="#080808" text-anchor="middle">
        <tspan x="0" :y="-data.radius*.04">Total:</tspan>
        <tspan x="0" :y="data.radius*.17">{{ total }}</tspan>
      </text>
    </g>
  </svg>
</template>
