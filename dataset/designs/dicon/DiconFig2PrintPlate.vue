<script setup lang="ts">
import { computed, useId } from 'vue';
import DiconFig2Avatar from './DiconFig2Avatar.vue';
import { diconFig2PlateGeometry, type DiconFig2PlateInput } from './dicon-fig2-plate';

const props = defineProps<{ plate: DiconFig2PlateInput }>();
const model = computed(() => diconFig2PlateGeometry(props.plate));
const uid = useId();
</script>

<template>
  <svg :viewBox="`0 0 ${model.frame.join(' ')}`" role="img" aria-label="DICON feature cluster glyph" data-status="display-estimate">
    <defs>
      <linearGradient v-for="edge in model.transitions" :id="`${uid}-${edge.id}`" :key="edge.id"
        x1="0" y1="0" :x2="edge.axis === 'x' ? 1 : 0" :y2="edge.axis === 'y' ? 1 : 0">
        <stop v-for="stop in edge.stops" :key="stop.offset" :offset="stop.offset" :stop-color="stop.color" :stop-opacity="stop.opacity"/>
      </linearGradient>
      <filter :id="`${uid}-avatar-soft`" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
        <feConvolveMatrix order="3" edgeMode="none" kernelMatrix=".045 .12 .045 .12 .34 .12 .045 .12 .045"/>
      </filter>
    </defs>
    <rect width="100%" height="100%" fill="white"/>
    <rect v-for="cell in model.cells" :key="cell.feature" :data-feature="cell.feature" :x="cell.x" :y="cell.y"
      :width="cell.width" :height="cell.height" :fill="cell.fill"/>
    <rect v-for="edge in model.transitions" :key="edge.id" data-decoration="publication-edge" :x="edge.x" :y="edge.y"
      :width="edge.width" :height="edge.height" :fill="`url(#${uid}-${edge.id})`"/>
    <DiconFig2Avatar v-bind="model.avatar" :uid="`${uid}-art`" :filter-id="`${uid}-avatar-soft`"/>
  </svg>
</template>
