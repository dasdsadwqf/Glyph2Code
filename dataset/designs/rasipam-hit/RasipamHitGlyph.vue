<script setup lang="ts">
import {ref, shallowRef, useId, watch} from 'vue';
import {rasipamHitGeometry, type RasipamHitInput} from './rasipam-hit';

const props=withDefaults(defineProps<{
  data:RasipamHitInput; showCourt?:boolean; showTechnique?:boolean; showSecondary?:boolean; showContext?:boolean;
}>(),{showCourt:true,showTechnique:true,showSecondary:true,showContext:true});
const titleId=`${useId()}-title`;
const model=shallowRef<ReturnType<typeof rasipamHitGeometry>>();
const error=ref('');
const pointString=(points:readonly (readonly [number,number])[])=>points.map(point=>point.join(',')).join(' ');

watch(()=>props.data,data=>{
  try {
    model.value=rasipamHitGeometry(data);
    error.value='';
  } catch (reason) {
    error.value=reason instanceof Error?reason.message:String(reason);
  }
},{deep:true,immediate:true});
</script>

<template>
  <svg v-if="model" :viewBox="`0 0 ${model.frame[0]} ${model.frame[1]}`" role="img" :aria-labelledby="titleId"
    :data-input-kind="model.inputKind" :data-rasipam-sport="model.record.sport" :data-rasipam-technique="model.record.technique ?? 'unknown'"
    :data-rasipam-position-frequency="model.record.frequencies.position" :data-rasipam-technique-frequency="model.record.frequencies.technique"
    :data-rasipam-secondary-frequency="model.record.frequencies.secondary">
    <title :id="titleId">{{model.record.sport==='badminton'?'Badminton':'Tennis'}}Stroke glyph, technique {{model.record.technique ?? 'Unknown'}}</title>
    <rect :width="model.frame[0]" :height="model.frame[1]" fill="#ffffff" />
    <path v-if="model.outer" :d="model.outer.d" fill="none" :stroke="model.color" :stroke-width="model.outer.width" data-rasipam-body="true" />
    <g v-if="showCourt" data-rasipam-court="true" :stroke="model.color" :stroke-width="model.court.width" fill="none">
      <polygon v-if="model.court.selection" :points="pointString(model.court.selection.points)" :fill="model.color" stroke="none"
        :opacity="model.court.selection.opacity" data-rasipam-court-selection="true" />
      <polyline v-for="(path,i) in model.court.paths" :key="i" :points="pointString(path)" />
    </g>
    <g v-if="showTechnique" data-rasipam-technique-layer="true" :opacity="model.technique.opacity ?? 0">
      <path v-if="model.technique.cup" :d="model.technique.cup.d" fill="none" :stroke="model.color" :stroke-width="model.technique.cup.width" />
      <text v-if="model.technique.text!==null" :x="model.technique.at[0]" :y="model.technique.at[1]" text-anchor="middle"
        :fill="model.color" font-family="Arial, sans-serif" :font-size="model.technique.size">{{model.technique.text}}</text>
    </g>
    <g v-if="showSecondary && model.secondary.kind==='height'" data-rasipam-height="true" :opacity="model.secondary.opacity ?? 0">
      <rect v-for="(marker,i) in model.secondary.markers" :key="i" :x="marker.x" :y="marker.y" :width="marker.width"
        :height="marker.height" :fill="marker.selected?model.color:'none'" :stroke="model.color" stroke-width="2.25"
        :data-rasipam-selected="String(marker.selected)" />
    </g>
    <g v-if="showSecondary && model.secondary.kind==='pose'" data-rasipam-pose="true">
      <path v-for="sector in model.secondary.sectors" :key="sector.index" :d="sector.d" :fill="sector.selected?model.color:'none'"
        :fill-opacity="model.secondary.opacity ?? 0" :stroke="model.color" :stroke-width="model.secondary.width"
        :data-rasipam-selected="String(sector.selected)" />
    </g>
    <g v-if="showContext && model.context.length" data-rasipam-context="true" aria-hidden="true">
      <polyline v-for="leader in model.context" :key="leader.role" :points="pointString(leader.points)" :stroke-width="leader.width"
        :stroke="leader.color" :data-rasipam-leader="leader.role" />
    </g>
  </svg>
  <p v-if="error" role="status" data-rasipam-error="true">{{error}}</p>
</template>
