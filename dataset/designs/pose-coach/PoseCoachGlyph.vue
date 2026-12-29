<script setup lang="ts">
import { computed, useId } from 'vue';
import outline from './pose-runner-outline.json';
import { profilePoint, footStack, suggestionRadius, suggestionArrows, suggestionInk, suggestionFocus, oscillationPath, type PoseCoach } from '../_shared/pose-coach';

const props = defineProps<{ data: PoseCoach }>();
const id = `pose-${useId()}`;
const runner = outline.map(part=>'M'+part.map(p=>p.join(',')).join(' L')+'Z').join(' ');
const p = computed(() => props.data.kind==='profile' ? props.data : null);
const s = computed(() => props.data.kind==='suggestion' ? props.data : null);
const ink = computed(() => s.value ? suggestionInk(s.value) : '');
const center = computed(() => p.value ? profilePoint(p.value) : [0,0] as const);
</script>

<template>
  <svg :viewBox="`0 0 ${data.frame[0]} ${data.frame[1]}`" role="img" aria-label="PoseCoach running posture glyph">
    <template v-if="p">
      <defs><clipPath :id="id"><circle :cx="p.center[0]" :cy="p.center[1]" :r="p.radius" /></clipPath></defs>
      <circle :cx="p.center[0]" :cy="p.center[1]" :r="p.radius" :fill="p.surface" data-pose-disc />
      <g :clip-path="`url(#${id})`" stroke="white" :stroke-width="p.radius*.084">
        <path :d="`M${p.center[0]-p.radius},${p.center[1]} h${2*p.radius} M${p.center[0]},${p.center[1]-p.radius} v${2*p.radius}`" />
      </g>
      <g data-pose-marker :transform="`translate(${center[0]} ${center[1]}) scale(${p.radius})`">
        <rect v-if="p.joint!=='foot'" :x="-p.marker[0]/2" :y="-p.marker[1]/2" :width="p.marker[0]" :height="p.marker[1]" :fill="p.ink" />
        <rect v-for="part in (p.joint==='foot' ? footStack(p) : [])" :key="part.offset"
          :x="-p.marker[0]/2" :y="(part.offset-.5)*p.marker[1]" :width="p.marker[0]" :height="p.marker[1]"
          :fill="part.emphasis ? (p.theme==='solid' ? '#fff' : '#dfedf8') : p.ink"
          :stroke="p.theme==='outlined' ? '#416d97' : 'none'" stroke-width=".035"
          :data-strike-emphasis="part.emphasis ? 'yes' : 'no'" />
      </g>
    </template>
    <g v-else-if="s" data-pose-suggestion
      :transform="`translate(${s.center.join(' ')}) scale(${suggestionRadius(s.radius,s.severity)})`">
      <circle r="1" fill="white" :stroke="ink" :stroke-width="s.broadRing ? '.16' : '.046'" data-pose-ring />
      <circle v-if="!s.broadRing" r=".86" fill="none" :stroke="ink" stroke-width=".018" />
      <text v-if="s.variant==='custom'" x="0" y=".52" font-family="Georgia, serif" font-weight="bold"
        font-size="1.33" text-anchor="middle" fill="#070707">C</text>
      <template v-else>
        <path :d="runner" fill="#232022" />
        <circle v-if="s.variant==='dot'" :cx="suggestionFocus(s)[0]" :cy="suggestionFocus(s)[1]" r=".11" fill="#f70000" data-pose-focus />
        <g v-else data-pose-indicator>
          <path v-if="s.metric==='oscillation'" :d="oscillationPath()" fill="none" :stroke="ink" stroke-width=".112" />
          <path v-if="s.metric==='contact'" d="M-.59 .67 H.59" fill="none" :stroke="ink" stroke-width=".12" />
          <path v-if="s.metric==='coordination'" d="M-.34 .35 Q-.31 .28 -.12 .24 Q.03 .19 .12 .08 Q.21 -.03 .37 -.22 L.47 -.11 Q.26 .04 .17 .17 Q.13 .34 -.08 .37 Q-.24 .4 -.34 .35Z" :fill="ink" />
          <g v-for="(arrow,i) in suggestionArrows(s.metric)" :key="i" :fill="ink">
            <polyline :points="arrow.line" fill="none" :stroke="ink" :stroke-width="arrow.width" />
            <polygon :points="arrow.tip" />
          </g>
        </g>
      </template>
    </g>
  </svg>
</template>
