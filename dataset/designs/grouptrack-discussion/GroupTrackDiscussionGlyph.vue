<script setup lang="ts">
import {ref, shallowRef, watch} from 'vue';
import {groupTrackArc,groupTrackGeometry,groupTrackRadarPoint,groupTrackRadial,groupTrackSpiral,
  type GroupTrackData} from './grouptrack-discussion';
const props=defineProps<{data:GroupTrackData}>();
const model=shallowRef<ReturnType<typeof groupTrackGeometry>>();
const error=ref('');
const xy=(points:readonly (readonly [number,number])[])=>points.map(p=>p.join(',')).join(' ');
watch(()=>props.data,data=>{
  try {
    const next=groupTrackGeometry(data);
    model.value=JSON.parse(JSON.stringify(next)) as typeof next;
    error.value='';
  } catch(reason) {
    error.value=reason instanceof Error?reason.message:String(reason);
  }
},{deep:true,immediate:true});
</script>

<template>
  <svg v-if="model" :viewBox="'0 0 '+model.frame.join(' ')" style="overflow:hidden" role="img"
       aria-label="Group discussion participation, interaction and topic composition" :data-input-kind="model.inputKind" :data-grouptrack-variant="model.variant">
    <rect :width="model.frame[0]" :height="model.frame[1]" fill="#fff" />
    <polyline v-if="model.spiral" :points="xy(groupTrackSpiral(model.center,model.spiral))" fill="none"
      :stroke="model.spiral.color" :stroke-width="model.spiral.width" data-grouptrack-role="spiral-duration" />
    <polyline v-for="(bar,i) in model.bars" :key="'bar'+i"
      :points="xy([groupTrackRadial(model.center,bar.low,bar.angle),groupTrackRadial(model.center,bar.high,bar.angle)])"
      :stroke="bar.color" :stroke-width="bar.width" stroke-linecap="round" data-grouptrack-role="speech-bar" :data-member="bar.id" />
    <path v-for="(a,i) in model.arcs" :key="'arc'+i" :d="groupTrackArc(model.center,a)" :fill="a.color"
      :data-grouptrack-role="a.role" :data-topic="a.role==='topic'?a.id:undefined" />
    <circle v-if="model.innerDisc" :cx="model.center[0]" :cy="model.center[1]" :r="model.innerDisc.radius"
      :fill="model.innerDisc.color" data-grouptrack-role="inner-interaction" />
    <polygon v-if="model.radarPolygon.length" :points="xy(model.radarPolygon)"
      :fill="model.radarFill" data-grouptrack-role="speaker-radar" />
    <g v-for="p in model.radar" :key="p.id">
      <polyline :points="xy([model.center,groupTrackRadarPoint(model.center,{...p,radius:model.axisRadius})])"
        :stroke="model.radarAxisColor" stroke-width=".85" />
      <circle :cx="groupTrackRadarPoint(model.center,p)[0]" :cy="groupTrackRadarPoint(model.center,p)[1]" r="3"
        fill="#f4a539" data-grouptrack-role="member-point" :data-member="p.id" />
      <text :x="groupTrackRadarPoint(model.center,p)[0]+7" :y="groupTrackRadarPoint(model.center,p)[1]+4"
        font-family="Arial,sans-serif" font-size="12" fill="#353535">{{ p.id }}</text>
    </g>
  </svg>
  <p v-if="error" role="alert">{{ error }}</p>
</template>
