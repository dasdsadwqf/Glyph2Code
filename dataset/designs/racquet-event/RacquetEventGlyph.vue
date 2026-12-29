<script setup lang="ts">
import { computed } from 'vue'
import { racquetEventArcPath, racquetEventGeometry, type RacquetEventInput } from '../_shared/racquet-event'
import { racquetSourceLeaderSampling } from './racquet-source-leader-sampling'

const props=defineProps<{data:RacquetEventInput; publicationLeader?: boolean}>()
const result=computed<{geometry:ReturnType<typeof racquetEventGeometry>|null;error:string}>(previous=>{
  try {
    return {geometry:racquetEventGeometry(props.data),error:''}
  } catch(error) {
    return {geometry:previous?.geometry??null,error:error instanceof Error?error.message:String(error)}
  }
})
const g=computed(()=>result.value.geometry)
const leaders=computed(()=>{
  const model=g.value
  return model?.leaders.map(leader=>({
    leader, sampled: props.publicationLeader ? racquetSourceLeaderSampling(model, leader) : null,
  })) ?? []
})
const points=(value:readonly (readonly [number,number])[])=>value.map(p=>p.join(',')).join(' ')
const box=([x,y,width,height]:readonly [number,number,number,number])=>({x,y,width,height})
</script>

<template>
  <svg v-if="g" :viewBox="`0 0 ${g.frame.join(' ')}`" xmlns="http://www.w3.org/2000/svg" overflow="hidden"
    role="img" aria-label="Racket sport stroke event glyph" :data-input-kind="g.inputKind" :data-source-key="g.sourceKey"
    :data-racquet-variant="g.variant">
    <rect :width="g.frame[0]" :height="g.frame[1]" :fill="g.colors.background" data-racquet-role="background" />
    <g :transform="`matrix(${g.transform.join(' ')})`">
      <circle :cx="g.outer.center[0]" :cy="g.outer.center[1]" :r="g.outer.radius" fill="none" :stroke="g.outer.track"
        :stroke-width="g.outer.width" data-racquet-role="outer-track" />
      <circle v-if="g.outer.sweep===360" :cx="g.outer.center[0]" :cy="g.outer.center[1]" :r="g.outer.radius" fill="none"
        :stroke="g.outer.active" :stroke-width="g.outer.width" data-racquet-role="outer-value" />
      <path v-else :d="racquetEventArcPath(g.outer)" fill="none" :stroke="g.outer.active" :stroke-width="g.outer.width"
        data-racquet-role="outer-value" />
      <rect v-if="g.outer.gaps[0]" :x="g.outer.center[0]-g.outer.gaps[0]/2"
        :y="g.outer.center[1]-g.outer.radius-g.outer.width" :width="g.outer.gaps[0]"
        :height="2*(g.outer.radius+g.outer.width)" :fill="g.colors.background" />
      <rect v-if="g.outer.gaps[1]" :x="g.outer.center[0]-g.outer.radius-g.outer.width"
        :y="g.outer.center[1]-g.outer.gaps[1]/2" :width="2*(g.outer.radius+g.outer.width)"
        :height="g.outer.gaps[1]" :fill="g.colors.background" />
      <rect v-for="(cell,i) of g.matrix" :key="i" v-bind="box(cell.bounds)" :fill="cell.active ? g.colors.selected : g.colors.cell"
        data-racquet-role="position-cell" :data-racquet-cell="i" :data-racquet-active="cell.active" />
      <rect v-if="g.heightBar" v-bind="box(g.heightBar)" :fill="g.colors.selected" data-racquet-role="height" />
      <template v-for="(mark,i) of g.technique" :key="i">
        <circle v-if="mark.shape==='circle'" :cx="mark.center[0]" :cy="mark.center[1]" :r="mark.radius"
          fill="none" :stroke="g.colors.technique" :stroke-width="mark.width" data-racquet-role="strike-technique" />
        <polyline v-else :points="points(mark.closed ? [...mark.points,mark.points[0]!] : mark.points)" fill="none"
          :stroke="g.colors.technique" :stroke-width="mark.width" stroke-linecap="round" stroke-linejoin="miter"
          data-racquet-role="strike-technique" />
      </template>
      <g v-for="{leader, sampled} in leaders" :key="leader.role" data-racquet-role="source-leader" :data-racquet-label="leader.role">
        <rect v-for="strip in sampled?.strips" :key="strip.y" v-bind="strip" :fill="g.colors.leader"
          shape-rendering="crispEdges" data-racquet-publication-leader />
        <polyline :points="points(sampled?.points ?? leader.points)" fill="none" :stroke="g.colors.leader"
          :stroke-width="leader.width" stroke-linejoin="round" />
        <circle :cx="(sampled?.dot ?? leader.points[0]!)[0]" :cy="(sampled?.dot ?? leader.points[0]!)[1]"
          :r="leader.dotRadius" :fill="g.colors.leader" />
      </g>
    </g>
  </svg>
  <p v-if="result.error" role="status" data-racquet-error="true">{{ result.error }}</p>
</template>
