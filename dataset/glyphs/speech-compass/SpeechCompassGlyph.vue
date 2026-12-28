<script setup lang="ts">
import{computed,useId}from'vue';
import{speechCompassGeometry,type SpeechCompassData}from'../_shared/speech-compass';
import style from'../_shared/speech-compass-style.json'with{type:'json'};
const props=defineProps<{data:SpeechCompassData}>(),id='speech-compass-'+useId().replace(/[^a-zA-Z0-9_-]/g,'');
const result=computed(()=>{try{return{g:speechCompassGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
const box=computed(()=>result.value.g?.viewBox.split(' ').map(Number)??[0,0,1,1]);
</script>
<template>
  <p v-if="result.error" role="status">{{result.error}}</p>
  <svg v-else :viewBox="result.g!.viewBox" role="img" aria-label="语音方向提示 glyph">
    <defs><clipPath v-if="data.kind==='minimap'" :id="`${id}-wheel`"><circle :cx="data.center[0]" :cy="data.center[1]" :r="result.g!.radius"/></clipPath><filter :id="id" x="-.1" y="-.1" width="1.2" height="1.2" color-interpolation-filters="sRGB"><feGaussianBlur :stdDeviation="style.softness"/></filter></defs>
    <rect v-if="data.background" :x="box[0]" :y="box[1]" :width="box[2]" :height="box[3]" :fill="style.background" data-context="phone-background"/>
    <g :opacity="result.g!.opacity" :filter="`url(#${id})`" stroke-linecap="round" stroke-linejoin="round" data-speech-body>
      <path v-if="data.kind==='arrow'" :d="result.g!.arrowPath" fill="none" :stroke="result.g!.color" :stroke-width="result.g!.stroke" data-speech-arrow/>
      <template v-else-if="data.kind==='pointer'">
        <circle :cx="data.center[0]" :cy="data.center[1]" :r="result.g!.radius" fill="none" :stroke="style.ringColor" :stroke-width="result.g!.ringStroke" data-context="direction-ring"/>
        <path :d="result.g!.pointerPath" fill="none" :stroke="result.g!.color" :stroke-width="result.g!.stroke" data-speech-pointer/>
      </template>
      <template v-else-if="data.kind==='minimap'">
        <g :clip-path="`url(#${id}-wheel)`"><path v-for="(s,i) in result.g!.wheel" :key="i" :d="s.path" :fill="s.color" :stroke="s.color" stroke-width="1" data-speech-sector/></g>
        <circle v-if="result.g!.dot" :cx="result.g!.dot.cx" :cy="result.g!.dot.cy" :r="result.g!.dot.r" :fill="result.g!.dot.color" data-speech-dot/>
      </template>
      <path v-else :d="result.g!.edgePath" :fill="result.g!.color" data-speech-edge/>
    </g>
  </svg>
</template>
