<script setup lang="ts">
import {computed,useId} from 'vue'
import {arrivalVelocityGeometry,type ArrivalVelocityInput} from './arrival-velocity'

const props=defineProps<{data:ArrivalVelocityInput}>()
const uid=useId()
const result=computed<{geometry:ReturnType<typeof arrivalVelocityGeometry>|null;error:string}>(previous=>{
  try {
    return {geometry:arrivalVelocityGeometry(props.data),error:''}
  } catch(error) {
    return {geometry:previous?.geometry??null,error:error instanceof Error?error.message:String(error)}
  }
})
const g=computed(()=>result.value.geometry)
const points=(value:readonly (readonly [number,number])[])=>value.map(p=>p.join(',')).join(' ')
</script>

<template>
  <svg v-if="g" :viewBox="`0 0 ${g.frame.join(' ')}`" xmlns="http://www.w3.org/2000/svg" overflow="hidden"
    role="img" aria-label="Arrival velocity glyph" :data-input-kind="g.inputKind" :data-source-key="g.sourceKey"
    :data-arrival-diameter-micrometers="g.particleDiameterMicrometers">
    <defs>
      <clipPath :id="`${uid}-velocity-domain`">
        <circle :cx="g.center[0]" :cy="g.center[1]" :r="g.radius" />
      </clipPath>
      <linearGradient v-for="r of g.ribbons" :id="`${uid}-${r.role}`" :key="r.role" gradientUnits="userSpaceOnUse"
        :x1="r.x1" :x2="r.x2" y1="0" y2="0">
        <stop v-for="s of r.stops" :key="s.at" :offset="s.at" :stop-color="s.color" />
      </linearGradient>
    </defs>
    <rect :width="g.frame[0]" :height="g.frame[1]" :fill="g.background" data-arrival-role="background" />
    <g :transform="`matrix(${g.transform.join(' ')})`">
      <circle :cx="g.center[0]" :cy="g.center[1]" :r="g.radius" :fill="g.fieldColor" data-arrival-role="velocity-domain" />
      <template v-for="r of g.ribbons" :key="r.role">
        <template v-if="r.profile">
          <polygon v-for="layer of r.profile" :key="layer.opacity" :points="points(layer.points)"
            :fill="`url(#${uid}-${r.role})`" :opacity="layer.opacity" :data-arrival-role="r.role" :data-arrival-profile="layer.opacity" />
        </template>
        <polygon v-else :points="points(r.points)" :fill="`url(#${uid}-${r.role})`" :data-arrival-role="r.role" />
      </template>
      <line v-for="(s,i) of g.segments" :key="i" :x1="s.from[0]" :y1="s.from[1]" :x2="s.to[0]" :y2="s.to[1]"
        :stroke="s.color" :stroke-width="s.width" stroke-linecap="round" :data-arrival-role="s.role"
        :clip-path="s.role==='arrival' ? `url(#${uid}-velocity-domain)` : undefined" />
      <circle :cx="g.center[0]" :cy="g.center[1]" :r="g.originRadius" :fill="g.originColor" data-arrival-role="observation-origin" />
    </g>
  </svg>
  <p v-if="result.error" role="status" data-arrival-error="true">{{ result.error }}</p>
</template>
