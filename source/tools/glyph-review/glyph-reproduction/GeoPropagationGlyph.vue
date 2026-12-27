<script setup lang="ts">
import{computed}from'vue';import{geoPropagationGeometry,type GeoPropagationData}from'./geo-propagation';
const props=defineProps<{data:GeoPropagationData}>();const emit=defineEmits<{select:[time:number]}>();
const result=computed(()=>{try{return{g:geoPropagationGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
const viewport=computed(()=>{const[x,y,width,height]=(result.value.g?.viewBox??'0 0 1 1').split(' ').map(Number);return{x,y,width,height};});
</script>
<template>
 <p v-if="result.error" role="status">{{result.error}}</p>
 <svg v-else :viewBox="result.g!.viewBox" role="img" aria-label="地理传播时序网格 glyph">
  <rect v-bind="viewport" fill="white"/>
  <g>
   <rect v-for="c in result.g!.cells" :key="c.index" :x="c.x" :y="c.y" :width="c.width" :height="c.height" :fill="c.fill" :data-geo-time="c.index" role="button" tabindex="0" :aria-label="`选择时间 ${c.index}`" :aria-pressed="c.index===data.selected" @click="emit('select',c.index)" @keydown.enter.prevent="emit('select',c.index)" @keydown.space.prevent="emit('select',c.index)"><title>时间 {{c.index}} · {{data.valuesUnit==='count'?`发生次数 ${c.value}`:c.value===0?'零发生量':`相对显示值 ${c.value}`}}</title></rect>
  </g>
  <path :d="result.g!.gridEdges.join(' ')" fill="none" :stroke="data.gridColor" :stroke-width="data.gridWidth" pointer-events="none"/>
  <rect v-if="result.g!.selected" :x="result.g!.selected.x" :y="result.g!.selected.y" :width="data.cell[0]" :height="data.cell[1]" fill="none" :stroke="data.selectionColor" :stroke-width="data.selectionWidth" pointer-events="none" data-geo-selected/>
 </svg>
</template>
