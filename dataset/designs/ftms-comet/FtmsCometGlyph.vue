<script setup lang="ts">
import {computed,ref,watchPostEffect} from 'vue'
import {ftmsCometGeometry,type FtmsCometInput} from './ftms-comet'

const props=defineProps<{data:FtmsCometInput}>()
const model=computed(()=>{
  try{return {glyph:ftmsCometGeometry(props.data),error:null}}
  catch(error){return {glyph:null,error:error instanceof Error?error.message:String(error)}}
})
const artwork=ref<SVGSVGElement>(),canvas=ref<HTMLCanvasElement>()
const sampled=ref(false)
const factor=4

async function samplePublication(source:SVGSVGElement,width:number,height:number) {
  const copy=source.cloneNode(true) as SVGSVGElement
  copy.removeAttribute('style')
  const high=document.createElement('canvas')
  high.width=width*factor
  high.height=height*factor
  copy.setAttribute('width',String(high.width))
  copy.setAttribute('height',String(high.height))
  const uri=URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)],{type:'image/svg+xml'}))
  try {
    const image=new Image()
    image.src=uri
    await image.decode()
    const context=high.getContext('2d',{alpha:false})
    if (!context) throw new Error('FTMS printed figure sampling canvas unavailable')
    context.fillStyle='white'
    context.fillRect(0,0,high.width,high.height)
    context.drawImage(image,0,0)
    const rgba=context.getImageData(0,0,high.width,high.height).data
    const pixels=new ImageData(width,height)
    for (let row=0;row<height;++row) {
      for (let col=0;col<width;++col) {
        const dest=(row*width+col)*4
        for (let c=0;c<3;++c) {
          let sum=0
          for (let dy=0;dy<factor;++dy)
            for (let dx=0;dx<factor;++dx)
              sum+=rgba[((row*factor+dy)*high.width+col*factor+dx)*4+c]!
          pixels.data[dest+c]=Math.round(sum/(factor*factor))
        }
        pixels.data[dest+3]=255
      }
    }
    return pixels
  } finally {
    URL.revokeObjectURL(uri)
  }
}

watchPostEffect(onCleanup=>{
  const source=artwork.value,target=canvas.value,glyph=model.value.glyph
  sampled.value=false
  if (!glyph?.construction || !source || !target) return
  const [width,height]=glyph.options.frame
  if (![width,height].every(Number.isSafeInteger) || width*height>1024*1024) return
  let active=true
  onCleanup(()=>{active=false})
  void samplePublication(source,width,height).then(pixels=>{
    if (!active) return
    const context=target.getContext('2d')
    if (!context) return
    target.width=width
    target.height=height
    context.putImageData(pixels,0,0)
    sampled.value=true
  }).catch(()=>{
    if (active) sampled.value=false
  })
})
const dash=(length:number)=>`${length} ${length}`
const halfOutline=(x:number,y:number,minor:number,major:number,positive:boolean)=>
  `M ${x} ${y-major} A ${minor} ${major} 0 0 ${positive?1:0} ${x} ${y+major}`
const cubicPath=(curves:readonly (readonly (readonly[number,number])[])[])=>{
  let last: readonly[number,number] | undefined
  return curves.map(curve=>{
    const first=curve[0]
    const move=last&&first&&last[0]===first[0]&&last[1]===first[1]?'':`M ${first?.join(' ')} `
    last=curve[3]
    return `${move}C ${curve.slice(1).map(p=>p.join(' ')).join(' ')}`
  }).join(' ')
}
</script>

<template>
  <template v-if="model.glyph">
  <svg ref="artwork" v-show="!sampled" :aria-hidden="sampled || undefined"
    :viewBox="`0 0 ${data.options.frame.join(' ')}`" overflow="hidden"
    role="img" aria-label="FTMS ion cloud comet" data-ftms-comet :data-input-kind="data.inputKind"
    :data-state="model.glyph.state" :data-ions-known="model.glyph.ionsKnown"
    :data-sections-known="model.glyph.sectionsKnown">
    <g v-if="model.glyph.construction" fill="none" :stroke="data.options.color"
      :stroke-width="data.options.strokeWidth" stroke-linecap="butt"
      :stroke-dasharray="model.glyph.construction.dash.join(' ')"
      :stroke-dashoffset="model.glyph.construction.phase">
      <path :d="model.glyph.construction.centroidPath" data-ftms-role="construction" data-ftms-centroid />
      <path :d="model.glyph.construction.angularPath" data-ftms-role="construction" data-ftms-angular-guides />
    </g>
    <g :stroke="data.options.color" :stroke-width="data.options.strokeWidth" fill="none">
      <line v-for="(ridge,i) in model.glyph.ridges" :key="`ridge-${i}`" :x1="ridge.from[0]" :y1="ridge.from[1]"
        :x2="ridge.to[0]" :y2="ridge.to[1]" :stroke-dasharray="ridge.side==='far'?dash(data.options.farRailDash ?? 4):undefined"
        :stroke-dashoffset="ridge.side==='far'?ridge.dashOffset:undefined" data-ftms-role="ridge" />
      <g v-for="(section,i) in model.glyph.sections" :key="i" :data-ftms-section="i"
        :data-ion-count="section.ionCount ?? 'unknown'" :data-plot-radius="section.radius ?? 'unknown'">
        <template v-if="section.radius!==null && section.radius>0">
          <g :transform="`rotate(${section.angle} ${section.center.join(' ')})`">
            <ellipse v-if="!section.visibleSide" :cx="section.center[0]" :cy="section.center[1]"
              :rx="section.minor ?? 0" :ry="section.radius" data-ftms-role="section-outline" />
            <path v-else :d="halfOutline(section.center[0],section.center[1],section.minor ?? 0,section.radius,section.visibleSide==='positive')"
              data-ftms-role="section-outline" />
          </g>
          <path v-if="section.hiddenArc" :d="cubicPath(section.hiddenArc)" :stroke-dasharray="dash(data.options.sectionDash ?? 4)"
            data-ftms-role="section-outline" />
        </template>
        <text v-else-if="section.radius===null" :x="section.center[0]" :y="section.center[1]" fill="#757575" stroke="none">?</text>
      </g>
    </g>
    <circle v-for="(ion,i) in model.glyph.ions" :key="i" :cx="ion[0]" :cy="ion[1]" :r="data.options.pointRadius"
      :fill="data.options.color" :stroke="data.options.color" :stroke-width="data.options.strokeWidth" data-ftms-role="ion" />
  </svg>
  <canvas v-if="model.glyph.construction" v-show="sampled" ref="canvas"
    role="img" aria-label="FTMS ion cloud comet" data-ftms-publication />
  </template>
  <p v-else role="alert">{{model.error}}</p>
</template>
