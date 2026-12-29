<script setup lang="ts">
import {ref, shallowRef, useId, watch} from 'vue';
import {inclusiVizArcPath, inclusiVizArcPoint, inclusiVizBubblePath, inclusiVizEdgePath,
  inclusiVizGeometry, type InclusiVizData} from './inclusiviz-filter-bubble';

const props=withDefaults(defineProps<{data:InclusiVizData;showContext?:boolean}>(),{showContext:true});
const model=shallowRef<ReturnType<typeof inclusiVizGeometry>>();
const error=ref('');
const gradient=useId()+'-flow';
const xy=(points:readonly (readonly [number,number])[])=>points.map(p=>p.join(',')).join(' ');
watch(()=>props.data,data=>{
  try {
    const next=inclusiVizGeometry(data);
    model.value=JSON.parse(JSON.stringify(next)) as typeof next;
    error.value='';
  } catch (reason) {
    error.value=reason instanceof Error?reason.message:String(reason);
  }
},{deep:true,immediate:true});
</script>

<template>
  <svg v-if="model" :viewBox="'0 0 '+model.frame.join(' ')" style="overflow:hidden" role="img"
       aria-label="Community demographics and visits" :data-input-kind="model.inputKind" :data-inclusiviz-design="model.variant">
    <defs v-if="model.flow?.kind==='arc'&&model.flow.stops">
      <linearGradient :id="gradient" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop v-for="stop in model.flow.stops" :key="stop.offset" :offset="stop.offset" :stop-color="stop.color" />
      </linearGradient>
    </defs>
    <rect :width="model.frame[0]" :height="model.frame[1]" :fill="model.background" />
    <g v-if="model.bubble" :data-inclusiviz-role="model.variant==='bubble'?'population-disc':'boundary-rim'">
      <path v-if="model.bubble.outline" :d="inclusiVizBubblePath(model.bubble)" :fill="model.bubble.fill"
        :stroke="model.bubble.stroke" :stroke-width="model.bubble.strokeWidth" stroke-linejoin="round" />
      <circle v-else :cx="model.bubble.center[0]" :cy="model.bubble.center[1]" :r="model.bubble.radius"
        :fill="model.bubble.fill" :fill-opacity="model.inputKind==='record'?.31:1"
        :stroke="model.bubble.stroke" :stroke-width="model.bubble.strokeWidth" />
      <circle v-if="model.bubble.rim" :cx="model.bubble.center[0]" :cy="model.bubble.center[1]" :r="model.bubble.rim.radius"
        fill="none" :stroke="model.bubble.rim.color" :stroke-width="model.bubble.rim.width" />
    </g>
    <g v-if="model.flow?.kind==='edge'" data-inclusiviz-role="visit-link">
      <path :d="inclusiVizEdgePath(model.flow)" :stroke="model.flow.outerColor" fill="none"
        :stroke-width="model.flow.outerWidth" />
      <polygon :points="xy(model.flow.head)" :fill="model.flow.outerColor" />
      <path v-if="model.flow.innerWidth>0" :d="inclusiVizEdgePath(model.flow,true)" :stroke="model.flow.innerColor"
        fill="none" :stroke-width="model.flow.innerWidth" data-inclusiviz-role="visit-darker-edge" />
    </g>
    <polygon v-if="model.territory" :points="xy(model.territory.points)" :fill="model.territory.color"
             data-inclusiviz-role="territory" />
    <g v-for="(group,i) in model.groups" :key="group.id??i" data-inclusiviz-role="resident-group"
       :data-group-kind="group.kind" :data-group-share="group.value">
      <title v-if="group.id&&group.value!==null">{{ group.id }} {{ group.value*100 }}%</title>
      <template v-if="group.kind==='arc'&&group.value!==0">
        <circle v-if="group.sweep===0" :cx="inclusiVizArcPoint(group,group.start).x"
          :cy="inclusiVizArcPoint(group,group.start).y" :r="group.width/2" :fill="group.color" />
        <path v-else :d="inclusiVizArcPath(group)" :stroke="group.color"
          :stroke-width="group.width" fill="none" stroke-linecap="round" />
      </template>
      <path v-else-if="group.kind==='sector'&&group.sweep>0" :d="inclusiVizArcPath(group)" :fill="group.color" />
      <rect v-else-if="group.kind==='bar'" :x="group.base[0]" :y="group.base[1]-group.height"
        :width="group.width" :height="group.height" :fill="group.color" />
    </g>
    <path v-if="model.flow?.kind==='arc'" :d="inclusiVizArcPath(model.flow)" :stroke="model.flow.stops?'url(#'+gradient+')':model.flow.color"
      fill="none" :stroke-width="model.flow.width" stroke-linecap="round" data-inclusiviz-role="visit-arc" />
    <g v-if="showContext" data-inclusiviz-role="source-annotation">
      <polyline v-for="(line,i) in model.context.leaders" :key="'l'+i" :points="xy(line.points)"
        :stroke="line.color" :stroke-width="line.width" :stroke-dasharray="line.dash?.join(' ')" fill="none" />
      <circle v-for="(dot,i) in model.context.dots" :key="'d'+i" :cx="dot.center[0]" :cy="dot.center[1]"
        :r="dot.radius" :fill="dot.color" />
      <text v-for="(text,i) in model.context.texts" :key="'t'+i" :x="text.position[0]" :y="text.position[1]"
        :font-size="text.size" :font-weight="text.bold?700:400" font-family="Arial,sans-serif" :fill="text.color">{{ text.text }}</text>
    </g>
  </svg>
  <p v-if="model?.unknown.length" role="status">Some data unknown.</p>
  <p v-if="error" role="alert">{{ error }}</p>
</template>
