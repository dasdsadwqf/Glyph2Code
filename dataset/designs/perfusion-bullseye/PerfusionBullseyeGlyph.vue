<script setup lang="ts">
import { computed, useId } from 'vue';
import { bullseyeGeometry, type PerfusionBullseyeInput } from './perfusion-bullseye';

const props = defineProps<{ data: PerfusionBullseyeInput }>();
const shape = computed(() => bullseyeGeometry(props.data));
const publication = computed(() => shape.value.publicationStyle);
const edgeFilterId = useId();
const edgeKernel = computed(() => {
  const adjacent = publication.value?.edgeSmoothing ?? 0;
  if (!adjacent) return undefined;
  const weights = [adjacent, 1 - 2 * adjacent, adjacent];
  return weights.flatMap(row => weights.map(column => row * column)).join(' ');
});
const horizontalTransform = computed(() => {
  if (!publication.value) return undefined;
  const { horizontalScale } = publication.value;
  return `matrix(${horizontalScale} 0 0 1 ${props.data.center[0] * (1 - horizontalScale)} 0)`;
});
</script>

<template>
  <svg :viewBox="`0 0 ${data.frame[0]} ${data.frame[1]}`" role="img"
    aria-label="Bull’s-eye plot of myocardial perfusion at rest and under stress" :data-input-kind="data.inputKind">
    <defs v-if="edgeKernel">
      <filter :id="edgeFilterId" color-interpolation-filters="sRGB">
        <feConvolveMatrix order="3" :kernelMatrix="edgeKernel" edgeMode="none" />
      </filter>
    </defs>
    <g :transform="horizontalTransform" :filter="edgeKernel ? `url(#${edgeFilterId})` : undefined">
      <path v-for="sector in shape.sectors" :key="`${sector.id}-${sector.state}`" :d="sector.path"
        :fill="sector.fill" :stroke="sector.fill" stroke-width=".45"
        :data-myocardium-segment="sector.id" :data-perfusion-state="sector.state" />
      <g :stroke="publication?.outlineColor ?? '#737373'" :stroke-width="publication?.dividerWidth ?? 1.4" fill="none">
        <circle v-for="radius in shape.outlines" :key="radius" :cx="data.center[0]" :cy="data.center[1]" :r="radius"
          :stroke-width="publication?.ringWidth ?? 2.15" />
        <line v-for="(line, index) in shape.dividers" :key="index"
          :x1="line.from.x" :y1="line.from.y" :x2="line.to.x" :y2="line.to.y" />
      </g>
      <circle v-for="(disc,index) in shape.apexDiscs" :key="disc.radius" :cx="data.center[0]" :cy="data.center[1]"
        :r="disc.radius" :fill="disc.fill" :stroke="disc.outline ? (publication?.outlineColor ?? '#777777') : 'none'"
        :stroke-width="publication?.ringWidth ?? 1.1"
        :data-myocardium-segment="data.inputKind === 'record' ? 17 : undefined"
        :data-perfusion-state="data.inputKind === 'record' ? (index === 0 ? 'stress' : 'rest') : undefined"
        :data-display-context="data.inputKind === 'display-proxy' ? 'apex-appearance' : undefined" />
    </g>
  </svg>
</template>
