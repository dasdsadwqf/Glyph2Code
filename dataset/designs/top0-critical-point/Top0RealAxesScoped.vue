<script setup lang="ts">
import { computed, useTemplateRef, watchPostEffect } from 'vue'
import { rasterizeTop0Publication, type Top0PublicationProfile } from './top0-paper-scan'

defineOptions({ name: 'Top0RealAxesScoped' })
type Point = [number,number]
type Sign = 'repelling'|'attracting'
const props = defineProps<{
  data: { frame: Point; center: Point; profile: Top0PublicationProfile;
          realSigns: Sign[]; lengthScales: number[]; angleOffsets: number[] }
}>()
const canvas = useTemplateRef<HTMLCanvasElement>('figure')
const axisShapes = computed(() => props.data.profile.shapes.flatMap(shape => shape.role==='axis' ? [shape] : []))
const shapes = computed<Top0PublicationProfile['shapes']>(() => {
  const { center:[cx,cy], profile, realSigns, lengthScales, angleOffsets } = props.data
  return profile.shapes.map(shape => {
    if (shape.role==='plane-border') throw Error('Only three real axes are supported')
    const i=shape.role==='head'?shape.axis:shape.index
    const rad=angleOffsets[i]*Math.PI/180, cos=Math.cos(rad), sin=Math.sin(rad)
    const rotate=([x,y]:Point):Point=>[cx+cos*(x-cx)-sin*(y-cy),cy+sin*(x-cx)+cos*(y-cy)]
    const scale=lengthScales[i]
    if (shape.role!=='head') {
      const [x0,y0,x1,y1,w]=shape.params
      const endpoint=([x,y]:Point):Point=>rotate([cx+scale*(x-cx),cy+scale*(y-cy)])
      return {...shape,params:[...endpoint([x0,y0]),...endpoint([x1,y1]),w] as const}
    }
    const [sx,sy,ex,ey]=axisShapes.value[i].params
    const [x,y]=shape.index===0?[sx,sy]:[ex,ey]
    const shift=([px,py]:Point):Point=>rotate([px+(scale-1)*(x-cx),py+(scale-1)*(y-cy)])
    const [x0,y0,x1,y1,x2,y2]=shape.params
    const tip=shift([x0,y0]),left=shift([x1,y1]),right=shift([x2,y2])
    if (realSigns[i]==='repelling') return {...shape,params:[...tip,...left,...right] as const}
    const bx=(left[0]+right[0])/2,by=(left[1]+right[1])/2
    return {...shape,params:[bx,by,tip[0]+left[0]-bx,tip[1]+left[1]-by,
                                  tip[0]+right[0]-bx,tip[1]+right[1]-by] as const}
  })
})
const geometry = computed(() => {
  const signs = props.data.realSigns
  const axes = axisShapes.value.map((_,i) => {
    const stem=shapes.value.find(s=>s.role==='axis'&&s.index===i)!
    const p=stem.params
    return { sign:signs[i], shaft:[p.slice(0,2),p.slice(2,4)],width:p[4],
      heads:shapes.value.filter(s=>s.role==='head'&&s.axis===i).map(h=>[
        h.params.slice(0,2),h.params.slice(2,4),h.params.slice(4,6)]) }
  })
  return JSON.stringify({view:'0 0 '+props.data.frame.join(' '),
      kind:signs.every(s=>s===signs[0])?'node':'saddle',axes})
})
watchPostEffect(() => {
  const element=canvas.value
  if (!element) return
  const p={...props.data.profile,shapes:shapes.value}
  const {width,height,bytes}=rasterizeTop0Publication(p,props.data.frame,{axes:true,arrows:true,plane:false})
  const context=element.getContext('2d')
  if (!context) throw Error('TOP0 requires Canvas 2D')
  element.width=width
  element.height=height
  const image=new ImageData(width,height)
  image.data.set(bytes)
  context.putImageData(image,0,0)
})
</script>

<template>
  <canvas ref="figure" role="img" aria-label="TOP0 real eigendirection diagram" :data-geometry="geometry" />
</template>
