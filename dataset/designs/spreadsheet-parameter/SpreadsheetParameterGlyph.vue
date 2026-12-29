<script setup lang="ts">
import { computed, ref, watchEffect } from 'vue'
import { spreadsheetParameterGeometry, type SpreadsheetParameterInput } from './spreadsheet-parameter'
import { paintSpreadsheetParameterPublication, type SpreadsheetParameterPublication } from './spreadsheet-parameter-publication.ts'

type PreviewInput=SpreadsheetParameterInput & {publication?:SpreadsheetParameterPublication}
const props=defineProps<{data:PreviewInput}>()
const result=computed<{geometry:ReturnType<typeof spreadsheetParameterGeometry>|null;print:Uint8ClampedArray|null;error:string}>(previous=>{
  try {
    const geometry=spreadsheetParameterGeometry(props.data)
    const profile=props.data.inputKind==='display-proxy'?props.data.publication:undefined
    if (profile && profile.kind!==geometry.variant) throw new Error('Source sampling type and parameters disagree')
    const print=profile?paintSpreadsheetParameterPublication(geometry,profile):null
    return {geometry,print,error:''}
  } catch(error) {
    return {geometry:previous?.geometry??null,print:previous?.print??null,error:error instanceof Error?error.message:String(error)}
  }
})
const g=computed(()=>result.value.geometry)
const canvas=ref<HTMLCanvasElement>()
watchEffect(()=>{
  const target=canvas.value
  const print=result.value.print
  if (!target||!print) return
  const ctx=target.getContext('2d',{alpha:false})
  if (!ctx) return
  const image=ctx.createImageData(target.width,target.height)
  image.data.set(print)
  ctx.putImageData(image,0,0)
  target.dataset.printRendered='true'
},{flush:'post'})
const points=(value:readonly (readonly [number,number])[])=>value.map(p=>p.join(',')).join(' ')
const box=([x,y,width,height]:readonly [number,number,number,number])=>({x,y,width,height})
</script>

<template>
  <canvas v-if="g&&result.print" ref="canvas" :width="g.frame[0]" :height="g.frame[1]" role="img"
    style="display:block; max-width:100%; height:auto" aria-label="Visualization worksheet parameter glyph" :data-input-kind="g.inputKind"
    :data-source-key="g.sourceKey" :data-spreadsheet-parameter="g.variant" />
  <svg v-else-if="g" :viewBox="`0 0 ${g.frame.join(' ')}`" xmlns="http://www.w3.org/2000/svg" overflow="hidden"
    role="img" aria-label="Visualization worksheet parameter glyph" :data-input-kind="g.inputKind" :data-source-key="g.sourceKey"
    :data-spreadsheet-parameter="g.variant">
    <rect :width="g.frame[0]" :height="g.frame[1]" :fill="g.background" data-spreadsheet-role="header-background" />
    <g :transform="`matrix(${g.transform.join(' ')})`">
      <rect v-bind="box(g.plot.bounds)" :fill="g.plot.color" data-spreadsheet-role="plot-background" />
      <g v-if="g.strips.length" data-spreadsheet-role="palette" shape-rendering="crispEdges">
        <rect v-for="(strip,i) of g.strips" :key="i" v-bind="box(strip.bounds)" :fill="strip.color" />
      </g>
      <template v-for="(line,i) of g.lines" :key="`back-${i}`">
        <polyline v-if="line.role==='cube'" :points="points(line.points)" fill="none"
          :stroke="line.color" :stroke-width="line.width" :data-spreadsheet-role="line.role" />
      </template>
      <polygon v-for="(fill,i) of g.fills" :key="i" :points="points(fill.points)" :fill="fill.color" :data-spreadsheet-role="fill.role" />
      <template v-for="(line,i) of g.lines" :key="`front-${i}`">
        <polyline v-if="line.role!=='cube'" :points="points(line.points)" fill="none" stroke-linejoin="round"
          :stroke="line.color" :stroke-width="line.width" :data-spreadsheet-role="line.role" />
      </template>
      <rect v-if="g.border" v-bind="box(g.border.bounds)" :stroke="g.border.color"
        :stroke-width="g.border.width" fill="none" data-spreadsheet-role="plot-border" />
      <rect v-if="g.overlay" v-bind="box(g.overlay.bounds)" :stroke="g.overlay.color"
        :stroke-width="g.overlay.width" fill="none" data-spreadsheet-role="zoom-aperture" />
      <text v-if="g.label" :x="g.label.at[0]" :y="g.label.at[1]" :font-size="g.label.size"
        :fill="g.label.color" font-family="Arial, sans-serif" data-spreadsheet-role="zoom-factor">{{ g.label.text }}</text>
    </g>
  </svg>
  <p v-if="result.error" role="status" data-spreadsheet-error="true">{{ result.error }}</p>
</template>
