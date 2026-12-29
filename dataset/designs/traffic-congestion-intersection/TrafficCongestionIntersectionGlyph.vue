<script setup lang="ts">
import {computed, ref, shallowRef, watch} from 'vue';
import {trafficIntersectionGeometry, trafficSectorPath, type TrafficIntersectionData} from './traffic-congestion-intersection';
const props=withDefaults(defineProps<{data:TrafficIntersectionData;showContext?:boolean;autoExtent?:boolean}>(),{showContext:true});
const model=shallowRef<ReturnType<typeof trafficIntersectionGeometry>>();
const error=ref('');
const viewBox=computed(() => {
  const geometry=model.value;
  if (!geometry) return [0,0,0,0];
  const [width,height]=geometry.frame;
  if (!props.autoExtent||geometry.inputKind!=='record') return [0,0,width,height];
  const [cx,cy]=geometry.center;
  const extent=Math.max(geometry.guide.radius+geometry.guide.width/2,
    ...geometry.sectors.map(sector=>sector.outer+(sector.strokeWidth??0)/2))+1;
  const left=Math.min(0,Math.floor(cx-extent)), top=Math.min(0,Math.floor(cy-extent));
  const right=Math.max(width,Math.ceil(cx+extent)), bottom=Math.max(height,Math.ceil(cy+extent));
  return [left,top,right-left,bottom-top];
});
watch(()=>props.data,data=>{
  try {
    const next=trafficIntersectionGeometry(data);
    model.value=JSON.parse(JSON.stringify(next)) as typeof next;
    error.value='';
  } catch (reason) {
    error.value=reason instanceof Error?reason.message:String(reason);
  }
},{deep:true,immediate:true});
</script>

<template>
  <svg v-if="model" :viewBox="viewBox.join(' ')" style="overflow:hidden" role="img"
       aria-label="Traffic speed, flow and entropy at an intersection" :data-input-kind="model.inputKind"
       :data-traffic-status="model.unknown.length ? 'partial' : 'ready'" data-traffic-intersection>
    <rect :x="viewBox[0]" :y="viewBox[1]" :width="viewBox[2]" :height="viewBox[3]" :fill="model.background" />
    <g v-if="showContext" data-traffic-intersection-role="map">
      <polyline v-for="(line,i) in model.context.lines" :key="i"
        :points="line.points.map(p=>p.join(',')).join(' ')" :stroke="line.color" :stroke-width="line.width" fill="none" />
    </g>
    <path v-for="(s,i) in model.sectors" :key="i" :d="trafficSectorPath(s,model.center)" :fill="s.fill"
      :stroke="s.stroke" :stroke-width="s.strokeWidth" :data-traffic-intersection-role="s.role"
      :data-road-id="s.roadId" :data-route-to="s.to" :data-traffic-value="s.value" />
    <circle :cx="model.center[0]" :cy="model.center[1]" :r="model.guide.radius" fill="none"
      :stroke="model.guide.color" :stroke-width="model.guide.width" data-traffic-intersection-role="guide" />
    <g v-if="showContext" data-traffic-intersection-role="labels">
      <text v-for="(label,i) in model.context.labels" :key="i" :x="label.position[0]" :y="label.position[1]"
        :font-size="label.size" :fill="label.color" font-family="Arial,sans-serif">{{ label.text }}</text>
    </g>
  </svg>
  <p v-if="model?.unknown.length" role="status">Some traffic data unknown.</p>
  <p v-if="error" role="alert">{{ error }}</p>
</template>
