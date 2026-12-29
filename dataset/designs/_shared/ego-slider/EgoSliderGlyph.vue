<script setup lang="ts">
import { computed } from 'vue';
import { annularPath } from '../smartadp';
import { alterColors, densityColors, egoCore, egoSquare, projectEgoBars, projectEgoRing,
  schematicAlterColors, schematicDensityColors, type EgoSnapshot } from '../ego-slider';

const props = defineProps<{ values: EgoSnapshot }>();
const frame = computed(() => {
  const { mode, firstExtent, secondExtent, alters } = props.values;
  return mode === 'pie' ? { mode, ...projectEgoRing(firstExtent, secondExtent, alters) }
    : { mode, ...projectEgoBars(firstExtent, secondExtent, alters) };
});
const colors = computed(() => props.values.schematic ? schematicAlterColors : alterColors);
const density = computed(() => {
  const palette = props.values.schematic ? schematicDensityColors : densityColors;
  return palette[props.values.densityShade] ?? palette[0];
});
const radius = computed(() => Math.max(props.values.schematic ? egoCore + 2 : 49, frame.value.first + 1, frame.value.second + 1));
</script>

<template>
  <svg v-if="frame.mode === 'pie'" :viewBox="`${-radius} ${-radius} ${2*radius} ${2*radius}`" role="img"
    aria-label="egoSlider annual network ring snapshot">
    <g data-first-degree :data-radius="frame.first">
      <template v-for="sector in frame.sectors" :key="sector.index">
        <circle v-if="frame.sectors.length === 1" :r="(frame.first + egoCore) / 2" fill="none"
          :stroke-width="frame.first - egoCore" :stroke="colors[sector.index]" :data-alter-sector="sector.index" />
        <path v-else :d="annularPath(0, 0, frame.first, egoCore, sector.start, sector.end)"
          :fill="colors[sector.index]" :stroke="values.schematic ? '#fff' : undefined"
          :data-alter-sector="sector.index" />
      </template>
    </g>
    <circle :r="egoCore" :fill="density" data-ego-density />
    <circle v-if="frame.second > egoCore" :r="frame.second" fill="none" stroke="#333" stroke-width="1.5" data-second-degree />
  </svg>
  <svg v-else :viewBox="`-7 -8 ${Math.max(54, frame.first + 14, frame.second + 14)} 56`" role="img"
    aria-label="egoSlider annual network bar snapshot">
    <rect :width="egoSquare" :height="egoSquare" :fill="density" data-ego-density />
    <rect v-for="(height, index) in frame.heights" :key="index" :x="index * egoSquare / 4" :y="egoSquare - height"
      :width="egoSquare / 4" :height="height" :fill="colors[index]" :data-alter-bar="index" />
    <rect y="-6" :width="frame.first" height="3" fill="#555656" data-first-degree />
    <rect :y="egoSquare + 3" :width="frame.second" height="3" fill="#555656" data-second-degree />
  </svg>
</template>
