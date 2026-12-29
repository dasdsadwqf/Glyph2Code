<script setup lang="ts">
import{computed}from'vue';import{fingerVoronoiGeometry,type FingerVoronoiData}from'./finger-voronoi';const props=defineProps<{data:FingerVoronoiData}>();const result=computed(()=>{try{return{g:fingerVoronoiGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
</script>
<template><p v-if="result.error" role="status">{{result.error}}</p><svg v-else :viewBox="result.g!.viewBox" role="img" aria-label="Finger structure Voronoi glyph"><template v-for="c in result.g!.cells" :key="c.id"><polygon v-if="c.polygon.length>=3" :points="c.polygon.map(p=>p.join(',')).join(' ')" :fill="c.fill" :stroke="data.stroke" :stroke-width="data.strokeWidth" stroke-linejoin="miter" :data-branch="c.id"/></template></svg></template>
