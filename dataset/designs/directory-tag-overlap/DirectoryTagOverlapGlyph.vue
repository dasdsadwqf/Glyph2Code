<script setup lang="ts">
import {computed, ref, watchPostEffect} from 'vue'
import {directoryTagGeometry,type DirectoryTagInput} from './directory-tag-overlap'
import {rasterizeDirectoryTagPublication} from './directory-tag-publication'

const props=defineProps<{data:DirectoryTagInput}>()
const result=computed<{geometry:ReturnType<typeof directoryTagGeometry>|null;error:string}>(previous=>{
  try {
    return {geometry:directoryTagGeometry(props.data),error:''}
  } catch(error) {
    return {geometry:previous?.geometry??null,error:error instanceof Error?error.message:String(error)}
  }
})
const g=computed(()=>result.value.geometry)
const surface=ref<HTMLCanvasElement>()
const publicationReady=ref(false)
const publication=computed(()=>{
  if (props.data.inputKind!=='display-proxy' || !props.data.publication || !g.value || result.value.error)
    return null
  try {return rasterizeDirectoryTagPublication(props.data)}
  catch {return null}
})
watchPostEffect(()=>{
  const frame=publication.value, canvas=surface.value
  publicationReady.value=false
  if (!frame || !canvas) return
  const context=canvas.getContext('2d')
  if (!context) return
  canvas.width=frame.width
  canvas.height=frame.height
  context.putImageData(new ImageData(frame.bytes,frame.width,frame.height),0,0)
  publicationReady.value=true
})
</script>

<template>
  <svg v-if="g" v-show="!publicationReady" :aria-hidden="publicationReady || undefined"
    :viewBox="`0 0 ${g.frame.join(' ')}`" xmlns="http://www.w3.org/2000/svg" overflow="hidden"
    role="img" aria-label="Directory tag intersection glyph" :data-input-kind="g.inputKind" :data-source-key="g.sourceKey"
    :data-dominant-tag="g.dominant" :data-overlap-tag="g.overlapTag" :data-overlap-ratio="g.ratio">
    <rect :width="g.frame[0]" :height="g.frame[1]" :fill="g.background" data-directory-background />
    <g :transform="`matrix(${g.transform.join(' ')})`">
      <rect v-if="g.outer" :x="g.outer.box[0]" :y="g.outer.box[1]" :width="g.outer.box[2]" :height="g.outer.box[3]"
        :fill="g.outer.color" data-directory-rectangle="dominant" />
      <rect v-if="g.inner" :x="g.inner.box[0]" :y="g.inner.box[1]" :width="g.inner.box[2]" :height="g.inner.box[3]"
        :fill="g.inner.color" data-directory-rectangle="overlap" />
      <rect v-for="(part,i) in g.context" :key="i" :x="part.box[0]" :y="part.box[1]" :width="part.box[2]" :height="part.box[3]"
        :fill="part.color" data-directory-context="folder-divider" />
      <text v-if="g.label" :x="g.label.baseline[0]" :y="g.label.baseline[1]" :font-size="g.label.fontSize"
        font-family="Arial, sans-serif" :textLength="g.label.width" lengthAdjust="spacingAndGlyphs" :fill="g.label.color"
        data-directory-context="directory-label">{{ g.label.text }}</text>
    </g>
  </svg>
  <canvas v-if="publication" v-show="publicationReady" ref="surface"
    role="img" aria-label="Directory tag intersection glyph" data-directory-tag-publication />
  <p v-if="result.error" role="status" data-directory-tag-error>{{ result.error }}</p>
</template>
