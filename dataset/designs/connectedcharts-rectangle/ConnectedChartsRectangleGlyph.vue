<script setup lang="ts">
import {ref, shallowRef, useId, watch} from 'vue';
import {connectedChartsRectangleGeometry, type ConnectedChartsRectangleData} from './connectedcharts-rectangle';

const props=withDefaults(defineProps<{data:ConnectedChartsRectangleData;showContext?:boolean}>(),{showContext:true});
const uid=useId();
const model=shallowRef<ReturnType<typeof connectedChartsRectangleGeometry>>();
const error=ref('');
watch(()=>props.data,data=>{
  try{
    model.value=connectedChartsRectangleGeometry(data);
    error.value='';
  }catch(reason){
    error.value=reason instanceof Error?reason.message:String(reason);
  }
},{deep:true,immediate:true});
</script>

<template>
  <svg v-if="model" :viewBox="'0 0 '+model.frame.join(' ')" role="img" aria-label="Multivariate rectangle scatterplot"
       :data-input-kind="model.inputKind" :data-rectangle-state="model.state" style="overflow:hidden">
    <defs v-if="model.edgeSoftness">
      <filter :id="uid+'-edge'" x="-100%" y="-100%" width="300%" height="300%" color-interpolation-filters="sRGB">
        <feGaussianBlur :stdDeviation="model.edgeSoftness" />
      </filter>
    </defs>
    <rect :width="model.frame[0]" :height="model.frame[1]" :fill="model.background" />
    <rect v-if="model.mark" v-bind="model.mark" :filter="model.edgeSoftness?'url(#'+uid+'-edge)':undefined"
          data-connectedcharts-role="rectangle" />
    <line v-for="(line,index) in showContext?model.context:[]" :key="index" :data-connectedcharts-role="line.role"
          :x1="line.points[0][0]" :y1="line.points[0][1]" :x2="line.points[1][0]" :y2="line.points[1][1]"
          :stroke="line.stroke" :stroke-width="line.width" />
  </svg>
  <p v-if="error" role="alert">{{ error }}</p>
</template>
