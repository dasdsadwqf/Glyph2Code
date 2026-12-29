<script setup lang="ts">
import {computed} from 'vue'
import {wallShearStressGeometry,type WallShearStressInput} from './wall-shear-stress'

const props=defineProps<{data:WallShearStressInput}>()
const result=computed<{geometry:ReturnType<typeof wallShearStressGeometry>|null;error:string}>(previous=>{
  try {
    return {geometry:wallShearStressGeometry(props.data),error:''}
  } catch(error) {
    return {geometry:previous?.geometry??null,error:error instanceof Error?error.message:String(error)}
  }
})
const g=computed(()=>result.value.geometry)
const points=(value:readonly (readonly [number,number])[])=>value.map(p=>p.join(',')).join(' ')
</script>

<template>
  <svg v-if="g" :viewBox="`0 0 ${g.frame.join(' ')}`" xmlns="http://www.w3.org/2000/svg" overflow="hidden"
    role="img" aria-label="Vascular wall shear stress glyph" :data-input-kind="g.inputKind" :data-source-key="g.sourceKey"
    :data-wss-variant="g.variant">
    <rect :width="g.frame[0]" :height="g.frame[1]" :fill="g.background" data-wss-role="panel-field" />
    <text v-for="(t,i) of g.contextText" :key="i" :transform="`translate(${t.at.join(' ')}) scale(${t.scaleX} 1)`"
      :font-size="t.size" fill="white" font-family="Arial, sans-serif" font-weight="700" data-wss-role="context-text">{{ t.text }}</text>
    <polygon v-for="(p,i) of g.grayRibbons" :key="`g-${i}`" :points="points(p.points)" :fill="g.grayColor"
      data-wss-role="configuration-ribbon" :data-wss-sample="p.sample" />
    <polygon v-for="p of g.timeRibbons" :key="p.configId" :points="points(p.points)" :fill="g.timeColor"
      data-wss-role="time-ribbon" :data-wss-config="p.configId" />
    <circle v-for="(d,i) of g.disks" :key="`d-${i}`" :cx="d.center[0]" :cy="d.center[1]" :r="d.r"
      :fill="d.color" :opacity="d.opacity" :stroke="d.outline" :stroke-width="d.outline ? d.r * .1 : undefined"
      data-wss-role="sample-disk" :data-wss-config="d.configId" :data-wss-sample="d.sample" />
  </svg>
  <p v-if="result.error" role="status" data-wss-error="true">{{ result.error }}</p>
</template>
