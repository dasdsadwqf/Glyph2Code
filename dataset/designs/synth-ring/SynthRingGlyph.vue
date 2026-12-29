<script setup lang="ts">
import{computed,useId}from'vue';import{synthRingGeometry,type SynthRingData}from'./synth-ring';const gradientId=useId();const props=defineProps<{data:SynthRingData}>();const result=computed(()=>{try{return{g:synthRingGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template><p v-if="result.error" role="status">{{result.error}}</p><svg v-else :viewBox="result.g!.viewBox.join(' ')" role="img" aria-label="SynthLens two-layer reaction ring glyph" :data-reaction-id="result.g!.reactionId" :data-total-duration="result.g!.stats?.totalDuration" :data-total-yield="result.g!.stats?.totalYield"><title>{{result.g!.reactionId}} · Duration and yield · Three difficulty measures</title><rect width="100%" height="100%" :fill="data.background"/>
  <defs v-if="result.g!.publicationGradients.length || result.g!.publicationYieldBlur">
    <radialGradient v-for="gradient in result.g!.publicationGradients" :id="gradientId+'-'+gradient.role"
      :key="gradient.role" gradientUnits="userSpaceOnUse" :cx="data.center[0]" :cy="data.center[1]" :r="gradient.radius">
      <stop v-for="(stop,i) in gradient.stops" :key="i" :offset="stop.offset" :stop-color="stop.color" :stop-opacity="stop.alpha"/>
    </radialGradient>
    <filter v-if="result.g!.publicationYieldBlur" :id="gradientId+'-yield-blur'" color-interpolation-filters="sRGB">
      <feGaussianBlur :stdDeviation="result.g!.publicationYieldBlur"/>
    </filter>
  </defs>
  <g v-for="arcOffset in [0,2]" :key="arcOffset"
    :filter="arcOffset === 2 && result.g!.publicationYieldBlur ? 'url(#'+gradientId+'-yield-blur)' : undefined">
    <path v-for="a in result.g!.arcs.slice(arcOffset,arcOffset+2)" v-show="result.g!.publicationGradientByRole[a.channel]?.path ?? a.path"
      :key="a.channel" :d="result.g!.publicationGradientByRole[a.channel]?.path ?? a.path"
      :fill="result.g!.publicationGradientByRole[a.channel] ? 'url(#'+gradientId+'-'+a.channel+')' : a.color"
      :data-synth-arc="a.channel"/>
  </g>
  <path v-for="s in result.g!.difficulty" :key="s.field" :d="result.g!.publicationGradientByRole[s.field]?.path ?? s.path"
    :fill="result.g!.publicationGradientByRole[s.field] ? 'url(#'+gradientId+'-'+s.field+')' : s.color"
    :data-synth-difficulty="s.field"/>
  <g :stroke="data.borderColor" :stroke-width="data.borderWidth" fill="none"><circle v-for="(c,i) in result.g!.circles" :key="i" v-bind="c" :data-synth-outline="i"/><line v-for="(s,i) in result.g!.divider" :key="i" :x1="s.start.x" :y1="s.start.y" :x2="s.end.x" :y2="s.end.y" data-synth-divider/></g></svg></template>
