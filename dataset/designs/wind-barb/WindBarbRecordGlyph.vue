<script setup lang="ts">
import { computed, shallowRef, useId, useTemplateRef, watchPostEffect } from 'vue'
import { windBarbGeometry, type WindBarbData, type WindBarbGeometry } from '../_shared/wind-barb-record'
import { paintWindBarbPrint, windBarbLegendPrintPlan, windBarbPrintSamples } from '../_shared/wind-barb-legend-print'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ data: WindBarbData }>()
const id = useId()
const clipId = `wind-barb-record-frame-${id}`
const filterId = `wind-barb-record-filter-${id}`
const result = computed<{ snapshot: WindBarbGeometry | null; error: string }>(previous => {
  try {
    return { snapshot: windBarbGeometry(props.data), error: '' }
  } catch (error) {
    return { snapshot: previous?.snapshot ?? null, error: error instanceof Error ? error.message : String(error) }
  }
})
const snapshot = computed(() => result.value.snapshot)
const print = computed(() => props.data?.inputKind==='source-example' ? props.data.sourcePrint : undefined)
const svg = useTemplateRef<SVGSVGElement>('glyph')
const raster = useTemplateRef<HTMLCanvasElement>('print')
const painted=shallowRef<WindBarbGeometry|null>(null)
const printError=shallowRef('')
const showPrint=computed(()=>!!print.value && painted.value===snapshot.value && painted.value!==null)
watchPostEffect(onCleanup=>{
  const spec=print.value, model=snapshot.value, drawing=svg.value, output=raster.value
  printError.value=''
  if (!spec || !model || !drawing || !output || result.value.error) return
  let obsolete=false
  onCleanup(()=>{ obsolete=true })
  void (async ()=>{
    try {
      const plan=windBarbLegendPrintPlan(spec,[output.width,output.height])
      const samples=await windBarbPrintSamples(drawing,plan,model)
      if (obsolete) return
      paintWindBarbPrint(output,samples)
      painted.value=model
    } catch (error) {
      if (!obsolete) printError.value=error instanceof Error ? error.message : String(error)
    }
  })()
})
const matrix = computed(() => {
  if (!snapshot.value?.transform) return undefined
  const [sx, sy, tx, ty] = snapshot.value.transform
  return `matrix(${sx} 0 0 ${sy} ${tx} ${ty})`
})
</script>

<template>
  <svg
    v-if="snapshot"
    ref="glyph"
    :class="$attrs.class"
    :style="showPrint ? {display:'none'} : undefined"
    :viewBox="snapshot.viewBox"
    :overflow="snapshot.clipToFrame ? 'hidden' : 'visible'"
    role="img"
    aria-label="Weather observation wind barb glyph"
    :data-input-kind="snapshot.inputKind"
    :data-state="snapshot.state"
    :data-record-id="snapshot.recordId ?? undefined"
    :data-speed-knots="snapshot.speedKnots ?? undefined"
    :data-quantized-speed-knots="snapshot.quantizedSpeedKnots ?? undefined"
    :data-residual-knots="snapshot.residualKnots ?? undefined"
    :data-from-bearing-degrees="snapshot.fromBearingDegrees ?? undefined"
    :data-drawing-from-bearing-degrees="snapshot.drawingFromBearingDegrees ?? undefined"
    :data-flow-to-page-bearing-degrees="snapshot.flowToPageBearingDegrees ?? undefined"
    :data-clip-to-frame="snapshot.clipToFrame"
  >
    <title v-if="snapshot.recordId !== null">{{ snapshot.recordId }}</title>
    <defs v-if="snapshot.clipToFrame || snapshot.filterBounds">
      <clipPath v-if="snapshot.clipToFrame" :id="clipId" clipPathUnits="userSpaceOnUse">
        <rect v-bind="snapshot.bounds" />
      </clipPath>
      <filter
        v-if="snapshot.filterBounds"
        :id="filterId"
        v-bind="snapshot.filterBounds"
        filterUnits="userSpaceOnUse"
        primitiveUnits="userSpaceOnUse"
        color-interpolation-filters="sRGB"
      >
        <feGaussianBlur :stdDeviation="snapshot.style.edgeSoftness" />
      </filter>
    </defs>
    <rect v-bind="snapshot.bounds" :fill="snapshot.style.background" data-layer="background" />
    <g :clip-path="snapshot.clipToFrame ? `url(#${clipId})` : undefined">
      <g :transform="matrix" data-layer="placement">
        <g
          :transform="snapshot.angle === null ? undefined : `rotate(${snapshot.angle})`"
          :filter="snapshot.filterBounds ? `url(#${filterId})` : undefined"
          :stroke="snapshot.style.strokeColor"
          stroke-linecap="round"
          fill="none"
          data-layer="barb"
        >
          <line v-if="snapshot.shaft" v-bind="snapshot.shaft" :stroke-width="snapshot.style.shaftWidth" data-layer="shaft" />
          <polygon
            v-for="(flag, index) in snapshot.flags"
            :key="index"
            :points="flag.map(point => point.join(',')).join(' ')"
            :fill="snapshot.style.strokeColor"
            stroke="none"
            data-layer="flag"
          />
          <line
            v-for="(feather, index) in snapshot.feathers"
            :key="index"
            :x1="feather.x1" :y1="feather.y1" :x2="feather.x2" :y2="feather.y2"
            :stroke-width="snapshot.style.featherWidth"
            :data-layer="`${feather.kind}-feather`"
          />
          <circle
            v-for="(ring, index) in snapshot.calmRings"
            :key="index"
            cx="0" cy="0" :r="ring.r" :stroke-width="ring.strokeWidth"
            data-layer="calm-ring"
          />
        </g>
      </g>
    </g>
  </svg>
  <canvas v-if="print && snapshot" ref="print" role="img" aria-label="Weather observation wind barb glyph"
    :width="snapshot.bounds.width" :height="snapshot.bounds.height"
    :class="$attrs.class" :hidden="!showPrint" :style="{maxWidth:'100%',height:'auto'}"
    data-wind-barb-print :data-record-id="snapshot.recordId" :data-input-kind="snapshot.inputKind"
    :data-quantized-speed-knots="snapshot.quantizedSpeedKnots" />
  <p v-if="result.error" role="status">{{ result.error }}</p>
  <p v-if="printError" role="status" data-wind-barb-print-error>{{ printError }}</p>
</template>
