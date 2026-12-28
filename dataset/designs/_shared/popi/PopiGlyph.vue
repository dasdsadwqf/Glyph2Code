<script setup lang="ts">
import { computed } from 'vue';
import { filterCells, filterMarkers, type PopiData } from './popi';

const props=defineProps<{ data:PopiData }>();
const viewport=computed(() => {
  const data=props.data;
  const [w,h]=data.reference.slice(2);
  if (data.mode==='grid' || !data.selected || !data.selectionRing) return [0,0,w,h];
  const ring=data.selectionRing;
  const [x,y]=data.anchor.map((value,i)=>value+ring.center[i]*data.scale);
  const [rx,ry]=ring.radius.map(r=>(r+ring.width/2)*data.scale);
  const left=Math.min(0,x-rx), top=Math.min(0,y-ry);
  return [left,top,Math.max(w,x+rx)-left,Math.max(h,y+ry)-top];
});
const transform=computed(()=>`translate(${props.data.anchor.join(' ')}) scale(${props.data.scale})`);
const cells=computed(()=>props.data.mode==='grid'?filterCells(props.data.filters):[]);
const points=computed(()=>props.data.mode==='grid'?[]:filterMarkers(props.data.collaborators,props.data.hideUnmatched));
</script>

<template>
  <svg :viewBox="viewport.join(' ')" role="img" aria-label="PoPI glyph">
    <rect :x="viewport[0]" :y="viewport[1]" :width="viewport[2]" :height="viewport[3]" :fill="data.background" />
    <g :transform="transform">
      <template v-if="data.mode==='grid'">
        <rect v-for="(cell,i) in cells" :key="i" data-popi-filter=""
          :x="cell.slot[0]*(data.gap+data.cellSize)" :y="cell.slot[1]*(data.gap+data.cellSize)"
          :width="data.cellSize" :height="data.cellSize" :fill="cell.fill" />
      </template>
      <template v-else>
        <line v-for="point in (data.mode==='radial' ? points : [])" :key="point.index" :x2="point.x" :y2="point.y"
          stroke="#a5a5a5" :stroke-width="data.linkWidth" />
        <rect v-if="data.mode==='table'" :x="-data.core[0]" :y="-data.core[1]"
          :width="data.core[0]*2" :height="data.core[1]*2" fill="#d9d9d9" />
        <ellipse v-else :rx="data.core[0]" :ry="data.core[1]" fill="#d9d9d9" />
        <ellipse v-for="point in points" :key="point.index" data-popi-user="" :data-user="point.index"
          :cx="point.x" :cy="point.y" :rx="data.marker[0]" :ry="data.marker[1]" :fill="point.fill" />
        <ellipse v-if="data.selected && data.selectionRing" data-popi-selected=""
          :cx="data.selectionRing.center[0]" :cy="data.selectionRing.center[1]"
          :rx="data.selectionRing.radius[0]" :ry="data.selectionRing.radius[1]"
          :stroke-width="data.selectionRing.width" stroke="#fff" fill="none" />
      </template>
    </g>
  </svg>
</template>
