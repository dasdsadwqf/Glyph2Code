<script setup lang="ts">
import { computed, useId } from 'vue';
import { seedingConeOutline, streamlineSeedingTemplateGeometry, streamlineSeedingViewport,
  type SeedingTemplateInput } from './streamline-seeding-template';

const props=defineProps<{data:SeedingTemplateInput;fitViewport?:boolean}>();
const geometry=computed(()=>streamlineSeedingTemplateGeometry(props.data));
const fit=computed(()=>props.fitViewport && props.data.inputKind==='record');
const viewport=computed(()=>fit.value ? streamlineSeedingViewport(geometry.value)
  : [0,0,...geometry.value.frame] as const);
const id='streamline-seed-'+useId().replace(/[^a-zA-Z0-9-]/g,'');
</script>

<template>
  <svg xmlns="http://www.w3.org/2000/svg" :viewBox="viewport.join(' ')" overflow="hidden"
    :data-input-kind="data.inputKind" :data-seeding-class="geometry.classification"
    role="img" aria-label="Streamline seeding mark at a critical point">
    <rect :x="viewport[0] || undefined" :y="viewport[1] || undefined"
       :width="fit ? viewport[2] : '100%'" :height="fit ? viewport[3] : '100%'" fill="white" />
    <defs>
      <radialGradient :id="id+'-sphere'" cx="66%" cy="26%" r="76%">
        <stop offset="0" stop-color="#e485c7"/>
        <stop offset=".32" stop-color="#ca5994"/>
        <stop offset=".68" stop-color="#8a3d5a"/>
        <stop offset="1" stop-color="#2d1628"/>
      </radialGradient>
      <linearGradient :id="id+'-light-right'">
        <stop offset="0" stop-color="#5a2939"/>
        <stop offset=".55" stop-color="#914568"/>
        <stop offset=".89" stop-color="#c27bb2"/>
        <stop offset="1" stop-color="#a95084"/>
      </linearGradient>
      <linearGradient :id="id+'-light-left'" x1="100%" x2="0%">
        <stop offset="0" stop-color="#5a2939"/>
        <stop offset=".56" stop-color="#914568"/>
        <stop offset=".89" stop-color="#c27bb2"/>
        <stop offset="1" stop-color="#a95084"/>
      </linearGradient>
      <linearGradient :id="id+'-shadow'">
        <stop offset="0" stop-color="#32192c"/>
        <stop offset=".55" stop-color="#2d1628"/>
        <stop offset="1" stop-color="#532434"/>
      </linearGradient>
      <linearGradient :id="id+'-cap'">
        <stop offset="0" stop-color="#b65377"/>
        <stop offset=".60" stop-color="#623044"/>
        <stop offset="1" stop-color="#381929"/>
      </linearGradient>
    </defs>
    <g :transform="'translate('+geometry.center.join(' ')+') rotate('+geometry.angle+')'">
      <g v-if="geometry.sphereRadius!==null && geometry.spherePaint" :transform="`scale(${geometry.sphereRadius})`"
        style="isolation:isolate" data-seeding-role="sphere">
        <circle r="1" :fill="geometry.spherePaint.ambient" />
        <path v-for="layer in geometry.spherePaint.diffuse" :key="layer.path" :d="layer.path" :fill="layer.fill" />
        <g style="mix-blend-mode:plus-lighter">
          <path v-for="layer in geometry.spherePaint.highlight" :key="layer.path" :d="layer.path" :fill="layer.fill" />
        </g>
      </g>
      <circle v-else-if="geometry.sphereRadius!==null" :r="geometry.sphereRadius" :fill="'url(#'+id+'-sphere)'"
        data-seeding-role="sphere" />
      <g v-for="(cone,index) in geometry.cones" :key="index"
        :data-seeding-role="index===0 ? 'upper-cone' : 'lower-cone'">
        <path :d="seedingConeOutline(cone)" :fill="'url(#'+id+'-'+cone.shading+')'" />
        <ellipse v-if="cone.showCap" :cy="cone.baseY" :rx="cone.radius" :ry="cone.capDepth"
          :fill="'url(#'+id+'-cap)'" />
      </g>
    </g>
  </svg>
</template>
