<script setup lang="ts">
import { computed, useId } from 'vue';
import { tcpClusterGeometry, type TcpClusterInput } from './tcp-cluster';

const props = defineProps<{ data: TcpClusterInput }>();
const glyph = computed(() => tcpClusterGeometry(props.data));
const id = useId();
</script>

<template>
  <svg xmlns="http://www.w3.org/2000/svg" :viewBox="`0 0 ${glyph.frame.join(' ')}`" overflow="hidden"
    role="img" aria-label="Cluster glyph for tumor control models" :data-input-kind="data.inputKind">
    <rect width="100%" height="100%" fill="white" />
    <g :transform="glyph.nativeToViewport ? `matrix(${glyph.nativeToViewport.join(' ')})` : undefined">
      <defs>
        <radialGradient v-if="glyph.sphere" :id="id+'-sphere'" gradientUnits="userSpaceOnUse"
          :cx="glyph.sphere.center[0]" :cy="glyph.sphere.center[1]" :r="glyph.sphere.radius"
          :fx="glyph.sphere.light[0]" :fy="glyph.sphere.light[1]">
          <stop v-for="stop in glyph.sphere.stops" :key="stop.offset" :offset="stop.offset" :stop-color="stop.color" />
        </radialGradient>
        <template v-for="(link, index) in glyph.links" :key="index">
          <linearGradient v-if="link.profile" :id="id+'-link-'+index" gradientUnits="userSpaceOnUse"
            :x1="link.start[0]" :y1="link.start[1]" :x2="link.end[0]" :y2="link.end[1]">
            <stop v-for="[at, opacity] in link.profile.opacity" :key="at" :offset="at"
              stop-color="white" :stop-opacity="opacity" />
          </linearGradient>
          <linearGradient v-else-if="link.fade" :id="id+'-link-'+index" gradientUnits="userSpaceOnUse"
            :x1="link.start[0]" :y1="link.start[1]" :x2="link.end[0]" :y2="link.end[1]">
            <stop offset="0" stop-color="white" :stop-opacity="link.fade.startOpacity" />
            <stop :offset="link.fade.startUntil" stop-color="white" :stop-opacity="link.fade.startOpacity" />
            <stop :offset="Math.min(link.fade.startUntil + .01, .5)" stop-color="white" />
            <stop :offset="Math.max(link.fade.endFrom - .01, .5)" stop-color="white" />
            <stop :offset="link.fade.endFrom" stop-color="white" :stop-opacity="link.fade.endOpacity" />
            <stop offset="1" stop-color="white" :stop-opacity="link.fade.endOpacity" />
          </linearGradient>
          <filter v-if="link.edgeKernel" :id="id+'-soft-link-'+index" filterUnits="userSpaceOnUse"
            x="-10" y="-10" :width="glyph.background.size[0]+20" :height="glyph.background.size[1]+20"
            color-interpolation-filters="sRGB">
            <feConvolveMatrix order="3" :kernelMatrix="link.edgeKernel" edgeMode="none" />
          </filter>
        </template>
        <filter v-if="glyph.box?.edgeSigma" :id="id+'-soft-box'" x="-70%" y="-70%" width="240%" height="240%"
          color-interpolation-filters="sRGB">
          <feGaussianBlur :stdDeviation="glyph.box.edgeSigma" />
        </filter>
      </defs>
      <rect :x="glyph.background.origin[0]" :y="glyph.background.origin[1]"
        :width="glyph.background.size[0]" :height="glyph.background.size[1]"
        :fill="glyph.background.color" data-tcp-role="network-background" />
      <template v-if="data.inputKind==='record'">
        <path v-for="(link, index) in glyph.links" :key="index" :d="link.path" fill="white" data-tcp-role="connector" />
      </template>
      <circle v-if="glyph.sphere" :cx="glyph.sphere.center[0]" :cy="glyph.sphere.center[1]" :r="glyph.sphere.radius"
        :fill="`url(#${id}-sphere)`" :opacity="glyph.sphere.opacity" data-tcp-role="cohesion-sphere" />
      <template v-if="data.inputKind==='display-proxy'">
        <path v-for="(link, index) in glyph.links" :key="index" :d="link.path"
          :fill="link.profile || link.fade ? `url(#${id}-link-${index})` : 'white'"
          :filter="link.edgeKernel ? `url(#${id}-soft-link-${index})` : undefined" data-tcp-role="connector" />
      </template>
      <rect v-if="glyph.box" :x="glyph.box.center[0] - glyph.box.size[0] / 2" :y="glyph.box.center[1] - glyph.box.size[1] / 2"
        :width="glyph.box.size[0]" :height="glyph.box.size[1]" :fill="glyph.box.color"
        :filter="glyph.box.edgeSigma ? `url(#${id}-soft-box)` : undefined" data-tcp-role="variability-box" />
    </g>
  </svg>
</template>
