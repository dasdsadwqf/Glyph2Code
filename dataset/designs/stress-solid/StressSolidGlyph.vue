<script setup lang="ts">
import { computed } from 'vue';
import { stressSolidGeometry, stressSolidPaint, stressSolidViewport, type StressSolidData } from './stressSolid';

const props = defineProps<{ data: StressSolidData; fitViewport?: boolean }>();
const model = computed(() => props.data.layers.map(layer => ({ layer, ...stressSolidGeometry(layer) })));
const viewport = computed(() => props.fitViewport ? stressSolidViewport(props.data.frame, model.value)
  : [0, 0, ...props.data.frame] as const);
</script>

<template>
  <svg :viewBox="viewport.join(' ')" role="img" aria-label="Principal stress superquadric">
    <rect :x="viewport[0] || undefined" :y="viewport[1] || undefined"
      :width="fitViewport ? viewport[2] : '100%'" :height="fitViewport ? viewport[3] : '100%'" fill="white" />
    <g v-for="({ layer, faces, alpha, beta }) in model" :key="layer.wall"
       :data-solid-wall="layer.wall" :data-alpha="alpha" :data-beta="beta"
       :transform="`translate(${layer.center.join(' ')})`" :opacity="layer.opacity">
      <polygon v-for="(face, i) in faces" :key="i" :points="face.points" :data-end="face.cap"
               :fill="stressSolidPaint(face.cap ? layer.endColor : layer.color, face.shade)"
               :stroke="stressSolidPaint(face.cap ? layer.endColor : layer.color, face.shade)"
               stroke-width=".85" stroke-linejoin="round" />
    </g>
  </svg>
</template>
