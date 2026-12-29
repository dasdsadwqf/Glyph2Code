<script setup lang="ts">
import {computed} from 'vue'
import {vehicleMatchGeometry,type VehicleMatchInput} from './vehicle-match'

const props=defineProps<{data:VehicleMatchInput}>()
const result=computed<{geometry:ReturnType<typeof vehicleMatchGeometry>|null;error:string}>(previous=>{
  try {
    return {geometry:vehicleMatchGeometry(props.data),error:''}
  } catch(error) {
    return {geometry:previous?.geometry??null,error:error instanceof Error?error.message:String(error)}
  }
})
const g=computed(()=>result.value.geometry)
</script>

<template>
  <svg v-if="g" :viewBox="`0 0 ${g.frame.join(' ')}`" xmlns="http://www.w3.org/2000/svg" overflow="hidden"
    role="img" aria-label="VEHICLE match change glyph" :data-input-kind="g.inputKind" :data-source-key="g.sourceKey"
    :data-match-overflow="g.overflow?'true':'false'" :data-match-current-share="g.currentShare" :data-match-change="g.change">
    <rect :width="g.frame[0]" :height="g.frame[1]" fill="white" data-match-background />
    <g :transform="`matrix(${g.transform.join(' ')})`">
      <g :transform="`translate(${g.center.join(' ')})`">
        <circle :r="g.outerRadius" :fill="g.trackFill" :data-match-ring="g.trackRole" />
        <g v-for="(arc,i) in g.arcs" :key="i" :data-match-arc="arc.role" :data-match-sweep="arc.sweep">
          <path v-if="arc.d" :d="arc.d" :fill="arc.color" />
          <circle v-else :r="g.outerRadius" :fill="arc.color" />
        </g>
        <circle :r="g.innerRadius" :fill="g.diskFill" data-match-disk />
      </g>
      <circle v-if="g.dot" :cx="g.dot.center[0]" :cy="g.dot.center[1]" :r="g.dot.radius" :fill="g.dot.color" data-match-overflow-dot />
    </g>
  </svg>
  <p v-if="result.error" role="status" data-match-error>{{ result.error }}</p>
</template>
