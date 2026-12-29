<script setup lang="ts">
import { computed } from 'vue';
import { kiteGeometry, stressKiteViewport, wallKiteGeometry, type StressKiteData, type StressWallData } from './stressKite';

const props = defineProps<{ data: StressKiteData | StressWallData; fitViewport?: boolean }>();
const kite = computed(() => 'zoom' in props.data ? kiteGeometry(props.data) : undefined);
const walls = computed(() => 'inner' in props.data ? {
  inner: wallKiteGeometry(props.data.inner),
  outer: wallKiteGeometry(props.data.outer),
} : undefined);
const view = computed(() => {
  const frame = props.data.frame;
  if (!props.fitViewport) return [0,0,...frame];
  const shapes = kite.value ? [kite.value] : walls.value ? [walls.value.inner,walls.value.outer] : [];
  return stressKiteViewport(frame,shapes);
});
const background = computed(() => {
  const [x,y,width,height] = view.value;
  return props.fitViewport ? {x,y,width,height} : {width:'100%',height:'100%'};
});
</script>

<template>
  <svg class="stress-kite" :viewBox="view.join(' ')" role="img"
       :aria-label="walls ? 'Inner and outer wall principal stress comparison' : 'Principal stress arrow-to-kite transition'">
    <rect v-bind="background" fill="white" />
    <g v-if="kite" :transform="kite.transform">
      <path :d="kite.outline" fill="#00007f" />
      <path :d="kite.fill" fill="#334c7f" />
    </g>
    <template v-else-if="walls">
      <path data-wall="inner" :transform="`matrix(${walls.inner.matrix.join(' ')})`"
            :d="walls.inner.outline" fill="#f0eb59" />
      <g data-wall="outer" :transform="`matrix(${walls.outer.matrix.join(' ')})`">
        <path :d="walls.outer.outline" fill="#00007f" />
        <path :d="walls.outer.fill" fill="#334c7f" />
      </g>
      <path :transform="`matrix(${walls.inner.matrix.join(' ')})`"
            :d="`${walls.inner.outline} ${walls.inner.fill}`" fill="#ccc912" fill-rule="evenodd" />
    </template>
  </svg>
</template>
