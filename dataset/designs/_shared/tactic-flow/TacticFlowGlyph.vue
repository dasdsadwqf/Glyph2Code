<script setup lang="ts">
import { computed } from 'vue';
import { timelineMarks,trapezoidParts,circleParts,type TacticFlowData } from './tacticFlow';
const props=defineProps<{data:TacticFlowData}>();
const result=computed(()=>{try{return{timeline:props.data.mode==='timeline'?timelineMarks(props.data):undefined,error:''};}catch(e){return{timeline:undefined,error:e instanceof Error?e.message:String(e)};}});
const timeline=computed(()=>result.value.timeline);
const viewBox=computed(()=>timeline.value?.viewBox??`0 0 ${props.data.frame.join(' ')}`);
const viewport=computed(()=>{const [x,y,width,height]=viewBox.value.split(' ').map(Number);return{x,y,width,height};});
const trapezoid=computed(()=>props.data.mode==='trapezoid'?trapezoidParts(props.data):[]);
const circle=computed(()=>props.data.mode==='circle'?circleParts(props.data):undefined);
</script>
<template>
  <p v-if="result.error" role="status">{{result.error}}</p>
  <svg v-else :viewBox="viewBox" role="img" aria-label="TacticFlow tactic glyph">
    <rect v-bind="viewport" fill="white" />
    <g v-if="timeline && data.mode==='timeline'" :stroke="data.outline??'#858585'" :stroke-width="data.strokeWidth">
      <rect v-if="timeline.head.width>0 && timeline.head.fill!==null" v-bind="timeline.head" :fill="timeline.head.fill" data-tactic-head />
      <path v-if="timeline.tail!==null" :d="timeline.tail" :fill="timeline.tailFill ?? undefined" data-tactic-tail />
      <rect v-bind="timeline.body" fill="white" />
      <line v-for="i in 2" :key="`row${i}`" :x1="timeline.body.x" :x2="timeline.body.x+timeline.body.width"
        :y1="timeline.body.y+i*timeline.rowHeight" :y2="timeline.body.y+i*timeline.rowHeight" />
      <line v-for="i in Math.max(0,data.events.length-1)" :key="`column${i}`" :x1="timeline.body.x+i*data.cell[0]"
        :x2="timeline.body.x+i*data.cell[0]" :y1="timeline.body.y" :y2="timeline.body.y+timeline.body.height" />
      <rect v-for="cell in timeline.cells" :key="`${cell.column}-${cell.row}`" :x="cell.x" :y="cell.y" :width="cell.width" :height="cell.height"
        :fill="cell.fill" stroke="none" :data-tactic-cell="`${cell.column}-${cell.row}`" />
      <rect v-for="cell in timeline.heat" :key="`heat${cell.column}-${cell.index}`" :x="cell.x" :y="cell.y" :width="cell.width" :height="cell.height"
        :fill="cell.fill" :fill-opacity="cell.opacity" stroke="none" :data-tactic-heat="`${cell.column}-${cell.index}`" />
      <g v-for="(court,i) in timeline.courts" :key="`court${i}`" fill="none" data-tactic-court>
        <rect v-bind="court" />
        <line v-for="level in [.25,.75]" :key="level" :x1="court.x" :x2="court.x+court.width" :y1="court.y+court.height*level" :y2="court.y+court.height*level" />
        <line :x1="court.x+court.width/2" :x2="court.x+court.width/2" :y1="court.y+court.height*.25" :y2="court.y+court.height*.75" />
        <line :x1="court.x-court.width*.1" :x2="court.x+court.width*1.1" :y1="court.y+court.height*.5" :y2="court.y+court.height*.5" />
      </g>
      <path v-if="timeline.selection" :d="timeline.selection.d" fill="none" :stroke="timeline.selection.stroke" :stroke-width="timeline.selection.strokeWidth" stroke-linejoin="round" data-tactic-selection />
    </g>
    <polygon v-for="(part,i) in trapezoid" :key="`trapezoid${i}`" :points="part.points.map(p=>p.join(',')).join(' ')" :fill="part.fill" stroke="white" :stroke-width="data.mode==='trapezoid'?(data.strokeWidth??2):2" :data-tactic-area="i" />
    <template v-if="circle && data.mode==='circle'">
      <g :transform="`translate(${data.center.join(' ')})`">
        <path v-for="(part,i) in circle.outer" :key="`outer${i}`" :d="part.path" :transform="`rotate(${part.start})`" fill="none" :stroke="part.color" :stroke-width="part.width" data-tactic-context />
        <template v-for="(part,i) in circle.inner" :key="`inner${i}`">
          <circle v-if="part.full" :r="data.innerRadius" :fill="part.color" stroke="white" stroke-width="1" data-tactic-result />
          <path v-else :d="part.path" :fill="part.color" stroke="white" stroke-width="1" data-tactic-result />
        </template>
      </g>
      <rect v-for="(bar,i) in circle.bars" :key="`bar${i}`" v-bind="bar" fill="#384342" :data-tactic-importance="i" />
    </template>
  </svg>
</template>
