<script setup lang="ts">
import{computed,onUnmounted,ref,useId,watch}from'vue';import{enviroGeometry,type EnviroPulseData}from'./enviropulse';import{createEdgeClock}from'../animated-edge';
const props=defineProps<{data:EnviroPulseData}>(),id='enviropulse-'+useId().replace(/[^a-zA-Z0-9_-]/g,''),elapsed=ref(0),clock=createEdgeClock();let raf:number|undefined,disposed=false;
function stop(){if(raf!==undefined)cancelAnimationFrame(raf);raf=undefined;clock.pause();}
function start(){if(disposed||raf!==undefined||!props.data.playing)return;const step=(now:number)=>{raf=undefined;if(disposed||!props.data.playing)return;elapsed.value=clock.tick(now);raf=requestAnimationFrame(step);};raf=requestAnimationFrame(step);}
watch(()=>[props.data,props.data.time],()=>{stop();clock.reset();elapsed.value=0;start();});watch(()=>props.data.playing,playing=>{if(playing)start();else stop();},{immediate:true});onUnmounted(()=>{disposed=true;stop();});
const result=computed(()=>{try{return{g:enviroGeometry({...props.data,time:props.data.time+elapsed.value}),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template>
 <p v-if="result.error" role="status">{{result.error}}</p>
 <svg v-else :viewBox="result.g!.viewBox" role="img" aria-label="EnviroPulse sentiment feedback glyph" :data-elapsed="elapsed">
  <g v-if="data.kind==='bar'">
   <text :x="result.g!.track.x" :y="data.center[1]-data.trackHeight/2-data.fontSize*.6" font-family="Arial,sans-serif" :font-size="data.fontSize" font-weight="bold" fill="#555" letter-spacing="1.6">negative</text>
   <text :x="data.center[0]" :y="data.center[1]-data.trackHeight/2-data.fontSize*.6" text-anchor="middle" font-family="Arial,sans-serif" :font-size="data.fontSize" font-weight="bold" fill="#555" letter-spacing="1.6">neutral</text>
   <text :x="result.g!.track.x+data.trackWidth" :y="data.center[1]-data.trackHeight/2-data.fontSize*.6" text-anchor="end" font-family="Arial,sans-serif" :font-size="data.fontSize" font-weight="bold" fill="#555" letter-spacing="1.6">positive</text>
   <rect v-bind="result.g!.track" :rx="data.trackHeight/2" fill="#000"/>
   <rect v-if="result.g!.bar.width" v-bind="result.g!.bar" :rx="data.trackHeight/2" :fill="result.g!.color" data-enviro-value/>
   <circle v-else :cx="data.center[0]" :cy="data.center[1]" :r="data.trackHeight*.45" :fill="result.g!.color" data-enviro-neutral/>
  </g>
  <g v-else-if="data.kind==='radar'">
   <line v-for="(a,i) in result.g!.axes" :key="i" :x1="data.center[0]" :y1="data.center[1]" :x2="a.end.x" :y2="a.end.y" stroke="black" :stroke-width="data.strokeWidth*1.4" stroke-linecap="round"/>
   <g v-for="(t,i) in result.g!.triangles" :key="i" :data-enviro-factor="i"><polygon :points="t.outer" fill="white" stroke="black" :stroke-width="data.strokeWidth" stroke-linejoin="round"/><polygon v-if="t.inner" :points="t.inner" :fill="result.g!.color"/></g>
  </g>
  <g v-else>
   <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.radius" fill="black"/>
   <template v-if="data.kind==='wave'"><defs><clipPath :id="id"><circle :cx="data.center[0]" :cy="data.center[1]" :r="data.radius"/></clipPath></defs><g :clip-path="`url(#${id})`"><line :x1="data.center[0]-data.radius" :x2="data.center[0]+data.radius" :y1="data.center[1]" :y2="data.center[1]" stroke="white" :stroke-width="data.strokeWidth*.6"/><path :d="result.g!.wave" fill="none" :stroke="result.g!.color" :stroke-width="data.strokeWidth" :opacity="data.opacity??1" stroke-linecap="round" stroke-linejoin="round" data-enviro-wave/></g></template>
   <g v-else :fill="result.g!.color" :stroke="result.g!.color" :opacity="data.opacity??1"><polygon :points="result.g!.contour" fill="none" :stroke-width="data.strokeWidth" stroke-linejoin="round" data-enviro-contour/><polygon :points="result.g!.pulse" stroke="none" data-enviro-pulse/></g>
  </g>
 </svg>
</template>
