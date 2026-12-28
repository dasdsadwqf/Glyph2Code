<script setup lang="ts">
import { computed } from 'vue';
import { fanSector } from '../_shared/biofabric-motif';
import { learnerColor, learnerGeometry, projectHex, splitViewport, type Pair, type SeqDynamicsData } from '../_shared/seqDynamics';

const props=defineProps<{data:SeqDynamicsData; fitViewport?:boolean}>();
const geom=computed(() => {
  const d=props.data;
  return d.mode==='learner'||d.mode==='split'?learnerGeometry(d,d.radiusUnit):undefined;
});
const viewBox=computed(() => {
  const data=props.data;
  return props.fitViewport&&data.mode==='split'&&geom.value
    ? splitViewport(data,geom.value).join(' ')
    : '0 0 '+data.reference.slice(2).join(' ');
});
const ink=computed(()=>{
  const d=props.data;
  return d.mode==='learner'||d.mode==='split'?learnerColor(d.variety,d.ink):'#6884b8';
});
const hex=computed(() => {
  const d=props.data;
  if (d.mode!=='radar' && d.mode!=='coop') return [];
  const [x,y]=d.radius;
  return d.mode==='radar'?projectHex([1,1,1,1,1,1],x,y,0)
    : [[-x/2,-y],[x/2,-y],[x,0],[x/2,y],[-x/2,y],[-x,0]] as Pair[];
});
const axes=computed(()=> {
  const d=props.data;
  return d.mode==='radar'||d.mode==='coop'?projectHex([1,1,1,1,1,1],...d.radius,0):[];
});
const points=(data:Pair[])=>data.map(p=>p.join(',')).join(' ');
const axisColors=['#fac458','#4c5f9d','#fd7094','#ff5356','#a1ddda','#5fc5ae'];
const seriesColors=['#d9d9d9','#c9a6d4','#ffad5d'];

function outerArc(radius:number, angle:number) {
  const rad=Math.min(359.99,angle)*Math.PI/180;
  return `M 0 ${-radius} A ${radius} ${radius} 0 ${angle>180?1:0} 1 ${radius*Math.sin(rad)} ${-radius*Math.cos(rad)}`;
}
</script>

<template>
  <svg :viewBox="viewBox" role="img" aria-label="SeqDynamics glyph">
    <g :transform="`translate(${data.center.join(' ')})`">
      <template v-if="data.mode==='learner' && geom">
        <circle data-seq-submissions="" :r="geom.radius" :fill="ink" stroke="#29354b" :stroke-width="geom.radius*.044" />
        <path v-if="geom.angle>0" data-seq-hard="" :d="fanSector(geom.radius*.978,geom.start,geom.angle)" fill="#ffcf6d" />
        <circle v-if="geom.innerRadius>0" data-seq-solved="" :r="geom.innerRadius" fill="#fff" :fill-opacity="data.innerOpacity"
          stroke="#fff" stroke-opacity=".72" :stroke-width="geom.radius*.032" />
        <path v-if="geom.activeAngle>0" data-seq-active="" :d="outerArc(geom.radius*(1+data.arcWidth/2),geom.activeAngle)"
          fill="none" :stroke="data.ink==='figure' ? '#f38263' : '#f26392'" :stroke-width="geom.radius*data.arcWidth" />
      </template>
      <template v-else-if="data.mode==='split' && geom">
        <path data-seq-submissions="" :d="fanSector(geom.radius,-90,180)" :fill="ink" stroke="#222" />
        <path data-seq-solved="" :d="fanSector(geom.innerRadius,90,180)" :fill="ink" stroke="#222" />
        <path v-if="geom.angle>0" data-seq-hard="" :d="fanSector(geom.radius,geom.start,Math.min(180,geom.angle))"
          fill="#f0c351" stroke="#393322" />
        <path v-if="data.solvedHardShare" :d="fanSector(geom.innerRadius,270-data.solvedHardShare*180,data.solvedHardShare*180)"
          fill="#f0c351" stroke="#393322" />
        <path v-if="geom.activeAngle>0" data-seq-active="" :d="outerArc(geom.radius*(1+data.arcWidth/2),geom.activeAngle)"
          fill="none" stroke="#f38263" :stroke-width="geom.radius*data.arcWidth" />
      </template>
      <template v-else-if="data.mode==='radar' || data.mode==='coop'">
        <polygon v-for="(series,i) in data.series" :key="i" :data-seq-series="i"
          :points="points(projectHex(series.values,...data.radius,0))"
          :fill="data.mode==='radar' ? ink : seriesColors[i]"
          :opacity="data.mode==='radar'||i===0 ? 1 : .26"
          :stroke="data.mode==='radar' ? '#313b4b' : 'none'" />
        <line v-for="(end,i) in axes" :key="i" :x2="end[0]" :y2="end[1]"
          :stroke="data.mode==='radar' ? '#27364c' : axisColors[i]" :stroke-opacity="data.mode==='radar'?.7:.35"
          :stroke-width="data.radius[0]*.016" />
        <template v-if="data.mode==='coop'">
          <line v-for="(point,i) in hex" :key="i" :x1="point[0]" :y1="point[1]"
            :x2="hex[(i+1)%hex.length][0]" :y2="hex[(i+1)%hex.length][1]"
            :stroke="axisColors[i]" :stroke-width="data.radius[0]*.06" stroke-linecap="round" />
        </template>
      </template>
    </g>
  </svg>
</template>
