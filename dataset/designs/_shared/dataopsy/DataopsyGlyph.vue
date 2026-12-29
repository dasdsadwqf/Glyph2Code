<script setup lang="ts">
import {computed} from 'vue';
import ComponentPieGlyph from '../../component-membership/ComponentPieGlyph.vue';
import {dataopsyGeometry,type DataopsyData} from './dataopsy';
const props=defineProps<{data:DataopsyData}>();
const result=computed(()=>{try{return{g:dataopsyGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template>
 <p v-if="result.error" role="status">{{result.error}}</p>
 <svg v-else :viewBox="result.g!.viewBox.join(' ')" role="img" aria-label="Dataopsy aggregate circle glyph" :data-count="result.g!.count??'unknown'" :data-record-status="result.g!.status" :data-color-clamped="result.g!.colorClamped">
  <title>{{result.g!.groupId}} · {{result.g!.status}} · {{result.g!.count??'unknown'}}</title>
  <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.radius" :fill="data.mode==='count'&&result.g!.status!=='unknown'?result.g!.color:'#ffffff'" data-dataopsy-fill/>
  <g v-if="data.mode==='pie'&&result.g!.slices.length" :transform="`translate(${data.center.join(' ')}) rotate(${result.g!.startAngle+90}) scale(${data.radius/48}) translate(-50 -50)`" data-dataopsy-pie>
   <ComponentPieGlyph :slices="result.g!.slices" :fill-radius="1" :outline="false" :separators="false" :x="0" :y="0" :width="100" :height="100" aria-hidden="true"/>
  </g>
  <line v-for="(s,i) in result.g!.separators" :key="i" :x1="data.center[0]" :y1="data.center[1]" :x2="s.x" :y2="s.y" :stroke="data.outlineColor" :stroke-width="data.separatorWidth" data-dataopsy-separator/>
  <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.radius" fill="none" :stroke="data.outlineColor" :stroke-width="data.outlineWidth" :stroke-dasharray="result.g!.status==='unknown'?'4 4':undefined" data-dataopsy-outline/>
  <g :aria-label="`Total records ${result.g!.label.text||'Unknown'}`" data-dataopsy-label>
   <path v-for="(p,i) in result.g!.label.parts" :key="i" :d="p.path" :transform="`translate(${p.x} ${p.y}) scale(${p.scale} ${-p.scale})`" :fill="result.g!.label.color" :stroke="data.label.haloWidth?data.label.haloColor:undefined" :stroke-width="data.label.haloWidth/p.scale" stroke-linejoin="round" paint-order="stroke fill" :data-numeral="p.digit"/>
  </g>
 </svg>
</template>
