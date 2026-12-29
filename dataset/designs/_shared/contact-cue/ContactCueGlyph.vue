<script setup lang="ts">
import{computed,useId}from'vue';
import{contactCueGeometry,type ContactCueData}from'./contact-cues';
import style from'./contact-cues-style.json'with{type:'json'};
const props=defineProps<{data:ContactCueData}>(),id='contact-'+useId().replace(/[^a-zA-Z0-9_-]/g,'');
const result=computed(()=>{try{return{g:contactCueGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
const tone=(amount:number)=>{const rgb=result.value.g?.rgb??[0,0,0];return'rgb('+rgb.map(v=>Math.round(amount>=0?v+(255-v)*amount:v*(1+amount))).join(',')+')';};
</script>
<template>
  <p v-if="result.error" role="status">{{result.error}}</p>
  <svg v-else :viewBox="result.g!.viewBox" role="img" aria-label="Industrial contact glyph">
    <defs v-if="data.kind==='sphere'">
      <radialGradient :id="`${id}-body`" cx=".47" cy=".47" r=".55"><stop offset="0" :stop-color="tone(.20)"/><stop offset=".72" :stop-color="tone(.08)"/><stop offset=".89" :stop-color="tone(-.02)"/><stop offset="1" :stop-color="tone(-.34)"/></radialGradient>
      <linearGradient :id="`${id}-gloss`" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="white" stop-opacity=".97"/><stop offset=".5" stop-color="white" stop-opacity=".55"/><stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
      <filter :id="`${id}-shadow`" x="-.75" y="-2" width="2.5" height="5" color-interpolation-filters="sRGB"><feGaussianBlur :stdDeviation="`${result.g!.rx*.10} ${result.g!.ry*.07}`"/></filter>
    </defs>
    <g v-if="data.kind==='sphere'" :transform="`translate(${data.center.join(' ')})`">
      <ellipse v-if="data.shadow" :cy="result.g!.ry*.95" :rx="result.g!.rx*.64" :ry="result.g!.ry*.115" fill="#454545" opacity=".39" :filter="`url(#${id}-shadow)`" data-context="contact-shadow"/>
      <g :transform="`rotate(${result.g!.rotation})`" data-contact-sphere :data-scales="result.g!.scales.join(' ')">
        <ellipse :rx="result.g!.rx" :ry="result.g!.ry" :fill="`url(#${id}-body)`"/>
        <ellipse :cx="-result.g!.rx*.025" :cy="result.g!.ry*.12" :rx="result.g!.rx*.72" :ry="result.g!.ry*.72" :fill="tone(.32)" opacity=".22"/>
        <ellipse :cy="-result.g!.ry*.38" :rx="result.g!.rx*.72" :ry="result.g!.ry*.49" :fill="`url(#${id}-gloss)`"/>
      </g>
    </g>
    <path v-else :transform="`translate(${data.center.join(' ')}) rotate(${result.g!.rotation})`" :d="result.g!.path" :fill="result.g!.color" :stroke="style.arrowStroke" stroke-width="2.5" :stroke-dasharray="result.g!.ghost?'4 4':undefined" :opacity="result.g!.displayOpacity" :data-filter-opacity="result.g!.opacity" :data-hidden-preview="result.g!.ghost" data-contact-arrow/>
  </svg>
</template>
