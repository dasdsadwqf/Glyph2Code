<script setup lang="ts">
import { computed } from 'vue'
import { projectSurface, surface, tensorEigenvalues, type Vec3 } from '../../components/tensor'

type Record = { uniaxiality: number; biaxiality: number; orientation: 'B-T' | 'F-N' }
type Options = {
  extent: number; axisMaximum: number; axisMinimumRatio: number; displayScaleX: number;
  exponentFloor: number; light: Vec3; strokeWidth: number;
}
const props=defineProps<{ record: Record; options: Options }>()
const frame=computed(() => `${-props.options.extent/2} ${-props.options.extent/2} ${props.options.extent} ${props.options.extent}`)
const mesh=computed(() => {
  const { uniaxiality, biaxiality, orientation } = props.record
  const [major,,minor] = tensorEigenvalues(uniaxiality,biaxiality)
  const { axisMaximum, axisMinimumRatio, exponentFloor, light } = props.options
  const minimum = axisMaximum * axisMinimumRatio
  const a = axisMaximum
  const b = minimum + (axisMaximum-minimum) * (1+3*minor)
  const c = minimum + (axisMaximum-minimum) * (1-1.5*major)
  const alpha = Math.max(exponentFloor,1-Math.abs(3*major+6*minor))
  const beta = Math.max(exponentFloor,1+3*minor)
  const view = ([x,y,z]: Vec3): Vec3 => orientation === 'B-T' ? [c*z,a*x,b*y] : [b*y,c*z,a*x]
  const length=Math.hypot(...light)
  return projectSurface(surface(alpha,beta),view,[light[0]/length,light[1]/length,light[2]/length])
})
</script>

<template>
  <svg :viewBox="frame" role="img" aria-label="Orthographic liquid crystal tensor superellipsoid">
    <g :transform="`scale(${options.displayScaleX} 1)`">
      <polygon v-for="(face, index) in mesh" :key="index" :points="face.points" data-tensor-face=""
        :fill="`rgb(${face.shade}, ${face.shade}, ${face.shade})`"
        :stroke="`rgb(${face.shade}, ${face.shade}, ${face.shade})`" :stroke-width="options.strokeWidth" />
    </g>
  </svg>
</template>
