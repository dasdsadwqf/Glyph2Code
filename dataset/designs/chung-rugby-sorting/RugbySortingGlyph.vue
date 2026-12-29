<script setup lang="ts">
import { computed, useId } from 'vue';
import { boundaryPath, directionBadge, timeHandle, type RugbyData } from './rugby';

const props=defineProps<{data:RugbyData;iconSources?:Readonly<Record<string,string>>;autoExtent?:boolean}>();
const id=`rugby-sorting-${useId()}`;
const eventUrl=computed(() => {
  const filename = `${props.data.event}.png`;
  return props.iconSources?.[filename] ?? `${import.meta.env.BASE_URL}matchpad-icons/${filename}`;
});
const viewBox=computed(() => {
  if (!props.autoExtent) return '-143 -157 286 300';
  const {radius,tortuosity,start,duration}=props.data;
  const rimExtent=Math.ceil(radius+tortuosity*1.14+.5);
  const {x,y,width,height}=timeHandle(102,duration);
  const radians=start*Math.PI/180;
  const sine=Math.sin(radians), cosine=Math.cos(radians);
  const corners=[[x,y],[x+width,y],[x,y+height],[x+width,y+height]];
  const xs=corners.map(([u,v])=>u*cosine-v*sine);
  const ys=corners.map(([u,v])=>u*sine+v*cosine);
  const left=Math.min(-143,-rimExtent,Math.floor(Math.min(...xs)-1));
  const top=Math.min(-157,-rimExtent,Math.floor(Math.min(...ys)-1));
  const right=Math.max(143,rimExtent,Math.ceil(Math.max(...xs)+1));
  const bottom=Math.max(143,rimExtent,Math.ceil(Math.max(...ys)+1));
  return [left,top,right-left,bottom-top].join(' ');
});
</script>

<template>
  <svg :viewBox="viewBox" role="img" aria-label="Chung rugby ranking glyph">
    <defs>
      <radialGradient :id="id"><stop offset=".72" stop-color="white" /><stop offset="1" :stop-color="data.gainColor" /></radialGradient>
    </defs>
    <path :d="boundaryPath(data.radius,data.tortuosity)" data-boundary stroke="#6d6e69" stroke-width=".85" fill="#cdcfcc" />
    <rect data-time v-bind="timeHandle(102,data.duration)" :transform="'rotate('+data.start+')'" fill="#ef0001" />
    <circle r="104" :fill="`url(#${id})`" :stroke="data.team==='home'?'#e81412':'#115db9'" data-team stroke-width="2" />
    <image x="-88" y="-89" width="176" height="187" :href="eventUrl" data-event-icon opacity=".77" />
    <g :transform="'rotate('+data.direction+')'" data-direction>
      <path :d="directionBadge(92,data.lateral)" data-lateral stroke="#111" stroke-width="2.6" fill="white" />
      <text x="0" y="-100" :transform="'rotate('+(-data.direction)+' 0 -110)'" text-anchor="middle" font-family="Arial,sans-serif"
        font-weight="700" font-size="35" data-phase>{{ data.phase }}</text>
    </g>
  </svg>
</template>
