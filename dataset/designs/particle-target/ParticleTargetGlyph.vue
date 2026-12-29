<script setup lang="ts">
import { computed, useId } from 'vue';
import scale from './particle-scale.json' with { type:'json' };
import { particleTargetFill, particleTargetObservationGeometry,
  type ParticleTargetObservation, type ParticleTargetObservationOverrides } from './particle-target-observation';

const props = defineProps<{
  counts?: readonly number[];
  radiusScale?: number;
  blur?: number;
  observation?: ParticleTargetObservation;
  observationOverrides?: ParticleTargetObservationOverrides;
}>();
const filterId = useId();
const rings = computed(() => scale.sizes.map((size,i) => ({
  size, radius: scale.radii[i]*(props.radiusScale ?? 1), fill: particleTargetFill(i,props.counts?.[i]??0),
})).reverse());
const observed=computed(()=>{
  if (!props.observation) return null;
  try {
    return { geometry:particleTargetObservationGeometry(props.observation,props.observationOverrides), error:null };
  } catch (error) {
    return { geometry:null, error:error instanceof Error?error.message:'Invalid particle size ring input' };
  }
});
</script>

<template>
  <p v-if="observed?.error" role="alert">{{ observed.error }}</p>
  <svg v-else-if="observed?.geometry" :viewBox="`0 0 ${observed.geometry.frame.join(' ')}`" role="img"
    aria-label="Visible particle size ring glyph" data-particle-target-observation
    :data-particle-unknown-sizes="observed.geometry.unknownSizes.join(',')">
    <defs>
      <clipPath :id="`${filterId}-native-edge`">
        <rect x="0" y="0" :width="observed.geometry.imageRight" :height="observed.geometry.frame[1]" />
      </clipPath>
      <filter :id="filterId" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
        <feGaussianBlur :stdDeviation="observed.geometry.blur" />
      </filter>
    </defs>
    <rect :width="observed.geometry.frame[0]" :height="observed.geometry.frame[1]" fill="#fff" />
    <g :clip-path="`url(#${filterId}-native-edge)`">
      <rect :width="observed.geometry.frame[0]" :height="observed.geometry.frame[1]" fill="#000" />
      <g :transform="observed.geometry.transform">
        <g :filter="`url(#${filterId})`">
          <path v-for="ring in observed.geometry.rings" :key="ring.size" :d="ring.path"
            :fill="ring.fill" fill-rule="evenodd" :data-particle-size="ring.size" />
        </g>
      </g>
    </g>
  </svg>
  <svg v-else viewBox="0 0 48 48" role="img" aria-label="Concentric particle size count glyph">
    <defs>
      <filter :id="filterId" x="-15%" y="-15%" width="130%" height="130%" color-interpolation-filters="sRGB">
        <feGaussianBlur :stdDeviation="blur ?? 1" />
      </filter>
    </defs>
    <rect width="48" height="48" fill="#000" />
    <g :filter="`url(#${filterId})`">
      <circle v-for="ring in rings" :key="ring.size" cx="24" cy="24" :r="ring.radius"
        :fill="ring.fill" :data-particle-size="ring.size" />
    </g>
  </svg>
</template>
