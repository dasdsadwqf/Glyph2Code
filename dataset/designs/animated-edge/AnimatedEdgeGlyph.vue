<script setup lang="ts">
import{computed,onUnmounted,ref,useId,watch}from'vue';
import{edgeParticleGeometry,createEdgeClock,type EdgeParticleData}from'../_shared/animated-edge';
const props=defineProps<{data:EdgeParticleData}>(),id='edge-particles-'+useId().replace(/[^a-zA-Z0-9_-]/g,''),elapsed=ref(0),clock=createEdgeClock();let raf:number|undefined,disposed=false;
function stop(){if(raf!==undefined)cancelAnimationFrame(raf);raf=undefined;clock.pause();}
function start(){if(disposed||raf!==undefined||!props.data.playing)return;const step=(now:number)=>{raf=undefined;if(disposed||!props.data.playing)return;elapsed.value=clock.tick(now);raf=requestAnimationFrame(step);};raf=requestAnimationFrame(step);}
watch(()=>[props.data,props.data.time,props.data.clockReset],()=>{stop();clock.reset();elapsed.value=0;start();});
watch(()=>props.data.playing,playing=>{if(playing)start();else stop();},{immediate:true});
onUnmounted(()=>{disposed=true;stop();});
const result=computed(()=>{try{return{g:edgeParticleGeometry({...props.data,time:props.data.time+elapsed.value}),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template>
  <p v-if="result.error" role="status">{{result.error}}</p>
  <svg v-else :viewBox="result.g!.viewBox" role="img" aria-label="Dynamic particle edge glyph" :data-elapsed="elapsed">
    <defs><clipPath :id="id" clipPathUnits="userSpaceOnUse"><rect x="0" :y="-data.edgeWidth/2" :width="result.g!.length" :height="data.edgeWidth"/></clipPath></defs>
    <g :transform="`translate(${data.from.join(' ')}) rotate(${result.g!.angle})`">
      <rect x="0" :y="-data.edgeWidth/2" :width="result.g!.length" :height="data.edgeWidth" :fill="data.edgeColor" data-edge-tunnel/>
      <g :clip-path="`url(#${id})`"><rect v-for="p in result.g!.particles" :key="p.key" :x="p.x" :y="data.particleOffsetY-data.particleHeight/2" :width="p.length" :height="data.particleHeight" :fill="data.particleColor" data-edge-particle/></g>
      <g v-if="data.showNodes" fill="white" :stroke="data.borderColor" :stroke-width="data.nodeStroke" data-context="edge-nodes"><circle :cx="result.g!.nodeFrom[0]" :cy="result.g!.nodeFrom[1]" :r="data.nodeRadius"/><circle :cx="result.g!.nodeTo[0]" :cy="result.g!.nodeTo[1]" :r="data.nodeRadius"/></g>
    </g>
  </svg>
</template>
