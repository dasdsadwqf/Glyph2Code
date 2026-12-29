<script setup lang="ts">
import {computed, ref, watchEffect} from 'vue';
import {paintSplatReferencePublication} from './splat-reference-publication';
import {splatDeformationGeometry,type SplatDeformationInput} from './splat-deformation';

const props=defineProps<{data:SplatDeformationInput}>();
const g=computed(()=>splatDeformationGeometry(props.data));
const publication=computed(()=>props.data.inputKind==='display-proxy'?props.data.display.publication:undefined);
const canvas=ref<HTMLCanvasElement|null>(null);
const publicationReady=ref(false);
watchEffect(onCleanup=>{
  const target=canvas.value, plan=publication.value;
  publicationReady.value=false;
  if(!target||!plan) return;
  let active=true;
  onCleanup(()=>{active=false;});
  void paintSplatReferencePublication(target,plan,()=>active).then(drawn=>{
    if(active) publicationReady.value=drawn;
  });
},{flush:'post'});
const points=(vertices:readonly (readonly number[])[])=>vertices.map(p=>p.join(',')).join(' ');
</script>

<template>
  <canvas v-if="publication" ref="canvas" :width="publication.frame[0]" :height="publication.frame[1]"
    role="img" aria-label="Published reference sphere for tangential deformation" :data-input-kind="data.inputKind" data-splat-state="ready"
    :data-splat-stage="data.stage" :data-splat-publication="publicationReady?'ready':'pending'"/>
  <svg v-else :viewBox="`0 0 ${g.frame.join(' ')}`" role="img" aria-label="Tangential deformation tensor glyph" xmlns="http://www.w3.org/2000/svg"
    overflow="hidden" :data-input-kind="data.inputKind" :data-splat-state="g.state" :data-splat-stage="data.stage">
    <polygon v-if="g.plane" :points="points(g.plane.vertices)" :fill="g.plane.fill" data-splat-role="tangent-plane" />
    <g v-if="g.body" :transform="`translate(${g.center.join(' ')}) rotate(${g.body.angle})`">
      <ellipse v-if="g.body.ry>0" :rx="g.body.rx" :ry="g.body.ry" :fill="g.body.fill" :stroke="g.body.stroke"
        :stroke-width="g.body.width" data-splat-role="tensor-body" />
      <line v-else-if="g.body.rx>0" :x1="-g.body.rx" :x2="g.body.rx" y1="0" y2="0"
        :stroke="g.body.stroke" :stroke-width="g.body.width" data-splat-role="tensor-body" />
      <circle v-else r="2.5" :fill="g.body.stroke" data-splat-role="tensor-body" />
    </g>
    <path v-for="(a,i) in g.axes" :key="i" :d="`M ${a.from.join(' ')} ${a.control?'Q '+a.control.join(' '):'L'} ${a.to.join(' ')}`"
      fill="none" :stroke="a.ink" :stroke-width="a.width" data-splat-role="axis" />
    <text v-for="(l,i) in g.labels" :key="i" :x="l.at[0]" :y="l.at[1]" :font-size="l.size" :fill="l.ink"
      font-family="Arial, sans-serif" data-splat-role="label">{{ l.text }}</text>
    <text v-if="g.state==='unknown'" :x="g.center[0]" :y="g.center[1]+6" font-size="18" text-anchor="middle">?</text>
  </svg>
</template>
