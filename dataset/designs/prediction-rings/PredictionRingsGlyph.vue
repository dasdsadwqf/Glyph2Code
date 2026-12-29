<script setup lang="ts">
import {computed,ref,useId,watch} from 'vue';
import {predictionGray,predictionRingsGeometry,type PredictionRingsData} from './prediction-rings';
import {polar} from '../_shared/smartadp';
const props=defineProps<{data:PredictionRingsData}>();
const emit=defineEmits<{select:[path:string[]]}>(),hover=ref<string|null>(null),id='prediction-'+useId().replace(/[^a-z0-9]/gi,'');
watch(()=>props.data,()=>{hover.value=null;},{deep:true});
const result=computed(()=>{try{return{g:predictionRingsGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
const focused=computed(()=>result.value.g?.nodes.find(n=>n.id===hover.value&&n.visible));
const confidence=computed(()=>focused.value?.meanProbability??result.value.g?.centerProbability??null);
const centerFill=computed(()=>confidence.value!==null&&props.data.inputKind==='record'&&props.data.options?predictionGray(confidence.value,props.data.options.grayRange):result.value.g?.centerColor);
const edges=computed(()=>{const circles:{r:number;depth:number}[]=[];for(const s of result.value.g?.sectors??[]){if(!circles.some(e=>e.depth===s.depth)){circles.push({r:s.outer,depth:s.depth});if(s.depth>0)circles.push({r:s.inner,depth:s.depth});}}return circles;});
const point=(r:number,a:number)=>polar(...props.data.center,r,props.data.startAngle+a);
function select(id:string){const n=result.value.g?.nodes.find(n=>n.id===id&&n.visible);if(n)emit('select',n.path);}
</script>
<template>
  <p v-if="result.error" role="status">{{result.error}}</p>
  <svg v-else-if="result.g" role="img" aria-label="Layered event prediction ring glyph" :viewBox="result.g.viewBox.join(' ')" :data-prediction-status="result.g.status" :data-prediction-population="result.g.population??'unknown'" :data-center-probability="confidence??'unknown'">
    <defs><filter :id="id" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur :stdDeviation="data.softness"/></filter></defs>
    <g :opacity="data.opacity" :filter="data.softness>0?`url(#${id})`:undefined">
      <path v-for="s in result.g.sectors" :key="s.id" :d="s.path" :fill="s.color" :data-prediction-node="s.id" :data-prediction-depth="s.depth" :data-prediction-start="s.start" :data-prediction-end="s.end" :data-node-population="s.population??'unknown'" :data-node-probability="s.meanProbability??'unknown'" :tabindex="data.inputKind==='record'?0:undefined" :role="data.inputKind==='record'?'button':undefined" :aria-label="`Prediction${s.depth===0?'Preferred':'Substitute'+s.depth} · ${s.event}`" @pointerenter="hover=s.id" @pointerleave="hover=null" @focus="hover=s.id" @blur="hover=null" @click="select(s.id)" @keydown.enter.prevent="select(s.id)" @keydown.space.prevent="select(s.id)">
        <title>{{s.event}} · {{s.population===null?'Original headcount unknown':`${s.population} records`}} · {{s.meanProbability===null?'Original probability unknown':`Mean probability${s.meanProbability.toFixed(4)}`}}</title>
      </path>
      <circle v-for="(edge,i) in edges" :key="i" :cx="data.center[0]" :cy="data.center[1]" :r="edge.r" fill="none" :stroke="data.boundaryColor" :stroke-width="data.outlineWidth" pointer-events="none"/>
      <template v-if="data.separatorWidth>0"><line v-for="s in result.g.sectors.filter(s=>!s.fullCircle)" :key="s.id" :x1="point(s.inner,s.start).x" :y1="point(s.inner,s.start).y" :x2="point(s.outer,s.start).x" :y2="point(s.outer,s.start).y" :stroke="data.boundaryColor" :stroke-width="data.separatorWidth" pointer-events="none"/></template>
      <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.centerRadius" :fill="result.g.sectors.length?centerFill:'none'" :stroke="result.g.sectors.length?data.boundaryColor:data.emptyColor" :stroke-width="Math.max(data.outlineWidth,1)" :stroke-dasharray="result.g.status==='unknown'?'3 3':undefined" data-prediction-center/>
    </g>
  </svg>
  <p v-if="result.g?.status==='empty'" role="status">Known absence of records. Prediction classes omitted.</p><p v-else-if="result.g?.status==='unknown'" role="status">Unknown record. No zero probability imputed.</p>
</template>
