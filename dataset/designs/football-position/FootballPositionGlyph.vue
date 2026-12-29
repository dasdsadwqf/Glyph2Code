<script setup lang="ts">
import { computed,useId } from 'vue';
import { footballPositionGeometry,type FootballPositionData } from './football-position';
import { sampledFootballTimelinePaths } from './football-timeline-sampling';

const props=defineProps<{data:FootballPositionData}>();
const id='football-position-'+useId().replace(/:/g,'');
const result=computed(()=>{
  const data=props.data;
  try {
    const g=footballPositionGeometry(data);
    const sampling=data.inputKind==='display-proxy'&&g.timeline.show&&data.timelineSampling
      ? sampledFootballTimelinePaths(data.frame,data.timelineSampling,{
        intervals:g.timeline.intervals,color:g.timeline.color,
        tickFractions:data.timeline.tickFractions,opacity:data.timeline.opacity,
        intervalOpacity:data.timeline.intervalOpacity??1,
      }) : null;
    return {g,sampling,error:''};
  } catch(error) {
    return {g:null,sampling:null,error:error instanceof Error?error.message:String(error)};
  }
});
</script>
<template><p v-if="result.error" role="status">{{result.error}}</p><svg v-else :viewBox="result.g!.viewBox.join(' ')" role="img" aria-label="Soccer relative position glyph" :data-player-id="result.g!.playerId" :data-zone-duration="result.g!.totalDuration??'unknown'" :data-timeline-status="result.g!.timeline.status"><title>{{result.g!.playerId}} · Nine-zone durations and playing interval</title><defs><filter :id="id" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB"><feGaussianBlur :stdDeviation="data.softness"/></filter></defs><rect :x="result.g!.viewBox[0]" :y="result.g!.viewBox[1]" :width="result.g!.viewBox[2]" :height="result.g!.viewBox[3]" :fill="data.background"/><g :filter="data.softness?'url(#'+id+')':undefined"><polygon v-for="cell in result.g!.cells" :key="cell.index" :points="cell.points.map(p=>p.join(',')).join(' ')" :fill="cell.color" :fill-opacity="cell.opacity" :data-football-zone="cell.key" :data-opacity="cell.opacity"/><g data-football-grid :stroke="result.g!.gridColor" :stroke-opacity="data.gridOpacity" :stroke-width="data.gridStrokeWidth" fill="none"><polygon v-for="cell in result.g!.cells" :key="cell.index" :points="cell.points.map(p=>p.join(',')).join(' ')" :data-football-grid-cell="cell.index"/></g><g v-if="result.g!.timeline.show && !result.sampling" data-football-timeline :fill="result.g!.timeline.color" :stroke="result.g!.timeline.color" :opacity="data.timeline.opacity"><rect v-for="(bar,i) in result.g!.timeline.bars" :key="i" v-bind="bar" stroke="none" :fill-opacity="data.timeline.intervalOpacity??1" :data-football-playing-interval="i"/><line :x1="result.g!.timeline.line[0]" :y1="result.g!.timeline.line[1]" :x2="result.g!.timeline.line[2]" :y2="result.g!.timeline.line[3]" :stroke-width="data.timeline.strokeWidth" data-football-time-axis/><line v-for="(t,i) in result.g!.timeline.ticks" :key="i" :x1="t[0]" :y1="t[1]" :x2="t[2]" :y2="t[3]" :stroke-width="data.timeline.strokeWidth" :data-football-time-tick="i"/></g></g><g v-for="marks in result.sampling ? [result.sampling] : []" key="sampled-timeline" shape-rendering="crispEdges" data-football-timeline data-football-timeline-sampling :data-football-sampled-ticks="data.timeline.tickFractions.length" :data-football-sampled-intervals="result.g!.timeline.intervals.length"><path v-for="mark in marks" :key="mark.fill" :d="mark.path" :fill="mark.fill" /></g></svg></template>
