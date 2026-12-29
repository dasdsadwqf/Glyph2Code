<script setup lang="ts">
import {computed,useId} from 'vue';
import {speechTwinGeometry,type SpeechTwinData} from './speech-twin';
const props=defineProps<{data:SpeechTwinData;autoExtent?:boolean}>(),clip=useId();const model=computed(()=>speechTwinGeometry(props.data,props.autoExtent));
</script>
<template>
 <svg :viewBox="model.viewport.join(' ')" role="img" aria-label="SpeechMirror composite role glyph">
  <rect :x="model.viewport[0]" :y="model.viewport[1]" :width="model.viewport[2]" :height="model.viewport[3]" fill="white" />
  <g fill="none" stroke="black" :stroke-width="data.shoulders.lineWidth" stroke-linecap="round">
   <path :d="model.shoulders" :stroke-opacity="data.shoulders.opacity" data-twin-shoulders />
   <path v-for="(arm,i) in model.arms" :key="i" :d="arm.path" :stroke-opacity="arm.opacity" :data-twin-arm="i" />
  </g>
  <circle v-for="(p,i) in model.positions" :key="i" :cx="p.x" :cy="p.y" :r="data.positionFrame.radius" fill="black" :fill-opacity="p.opacity" :data-twin-position="i" :data-twin-position-component="p.component" />
  <g :transform="`translate(${data.center.join(' ')})`">
   <defs><clipPath :id="clip"><polygon :points="model.polygon" /></clipPath></defs>
   <g :clip-path="`url(#${clip})`"><path v-for="(segment,i) in model.segments" :key="i" :d="segment.path" :fill="segment.color" :data-twin-emotion="segment.emotion" /></g>
   <circle :r="model.faceRadius" fill="#bebebe" data-twin-face />
   <g v-for="(eye,i) in model.eyes" :key="i"><circle :cx="eye.center[0]" :cy="eye.center[1]" :r="eye.radius" fill="white" /><circle :cx="eye.pupil[0]" :cy="eye.pupil[1]" :r="eye.pupilRadius" fill="#424242" :data-twin-pupil="i" /></g>
   <path :d="model.mouth.path" fill="none" stroke="white" :stroke-width="model.mouth.width" stroke-linecap="round" data-twin-mouth />
  </g>
 </svg>
</template>
