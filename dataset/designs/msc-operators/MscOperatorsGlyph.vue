<script setup lang="ts">
import { computed, shallowRef, useTemplateRef, watchPostEffect } from 'vue'
import { mscOperatorsGeometry, type MscOperatorsData } from './msc-operators'
import {
  paintMscPublicationCanvas,
  planMscPublicationSampling,
  type MscPublicationSampling,
  type MscPublicationSamplingPlan,
} from '../_shared/msc-publication-sampling'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ data: MscOperatorsData; publicationSampling?: MscPublicationSampling }>()
const result = computed<{ snapshot: ReturnType<typeof mscOperatorsGeometry> | null; error: string }>(previous => {
  try {
    return { snapshot: mscOperatorsGeometry(props.data), error: '' }
  } catch (error) {
    return { snapshot: previous?.snapshot ?? null, error: error instanceof Error ? error.message : String(error) }
  }
})

const sourceSvg = useTemplateRef<SVGSVGElement>('sourceSvg')
const sampleCanvas = useTemplateRef<HTMLCanvasElement>('sampleCanvas')
const publication = computed<{ plan: MscPublicationSamplingPlan | null; error: string }>(() => {
  const { snapshot, error } = result.value
  if (error || snapshot?.inputKind !== 'display-proxy' || props.publicationSampling === undefined) {
    return { plan: null, error: '' }
  }
  try {
    return { plan: planMscPublicationSampling(props.publicationSampling, snapshot.frame), error: '' }
  } catch (error) {
    return { plan: null, error: error instanceof Error ? error.message : String(error) }
  }
})
const painted = shallowRef<{ plan: MscPublicationSamplingPlan; ready: boolean; error: string }>()
const currentPaint = computed(() => painted.value?.plan === publication.value.plan ? painted.value : undefined)
const sampledReady = computed(() => currentPaint.value?.ready === true)
const errorText = computed(() => result.value.error || publication.value.error || currentPaint.value?.error || '')

watchPostEffect(onCleanup => {
  const plan = publication.value.plan
  const svg = sourceSvg.value
  const canvas = sampleCanvas.value
  if (!plan || !svg || !canvas) return
  let active = true
  onCleanup(() => { active = false })
  const isCurrent = () => active && publication.value.plan === plan &&
    sourceSvg.value === svg && sampleCanvas.value === canvas
  void paintMscPublicationCanvas(canvas, svg, plan, isCurrent).then(
    changed => {
      if (changed && isCurrent()) painted.value = { plan, ready: true, error: '' }
    },
    error => {
      if (isCurrent()) {
        const message = error instanceof Error ? error.message : String(error)
        painted.value = { plan, ready: false, error: message || 'MSC source sampling failed.' }
      }
    },
  )
})

function exportVectorSvg() {
  const svg = sourceSvg.value?.cloneNode(true) as SVGSVGElement | undefined
  if (svg?.hasAttribute('data-msc-vector-export')) {
    svg.removeAttribute('hidden')
    svg.removeAttribute('aria-hidden')
    svg.removeAttribute('style')
    svg.removeAttribute('data-msc-vector-export')
  }
  return svg ?? null
}

defineExpose({ exportVectorSvg })
</script>

<template>
  <svg
    v-if="result.snapshot"
    ref="sourceSvg"
    v-bind="sampledReady ? {hidden: true, style: 'display: none !important', 'aria-hidden': 'true', 'data-msc-vector-export': ''} : $attrs"
    :viewBox="result.snapshot.viewBox"
    role="img"
    aria-label="MSC mark operators"
    :data-input-kind="result.snapshot.inputKind"
    :data-msc-state="result.snapshot.state"
    :data-msc-count="result.snapshot.count"
    :data-msc-seed="result.snapshot.seed"
    :data-msc-operator="result.snapshot.operator"
    :data-msc-orientation="result.snapshot.orientation"
  >
    <title v-if="result.snapshot.recordId !== null">{{ result.snapshot.recordId }}</title>
    <rect
      :x="result.snapshot.frame[0]"
      :y="result.snapshot.frame[1]"
      :width="result.snapshot.frame[2]"
      :height="result.snapshot.frame[3]"
      :fill="result.snapshot.background"
    />
    <component
      :is="layer.kind"
      v-for="layer in result.snapshot.layers"
      :key="layer.id"
      v-bind="layer.attrs"
      :data-msc-layer="layer.role"
      :data-msc-id="layer.id"
    />
  </svg>
  <canvas
    v-if="publication.plan && result.snapshot"
    ref="sampleCanvas"
    v-bind="sampledReady ? $attrs : {style: 'display: none !important', 'aria-hidden': 'true'}"
    :width="publication.plan.outputSize[0]"
    :height="publication.plan.outputSize[1]"
    :hidden="!sampledReady"
    role="img"
    aria-label="MSC mark operators"
    data-msc-sampled
    :data-input-kind="result.snapshot.inputKind"
    :data-msc-state="result.snapshot.state"
    :data-msc-count="result.snapshot.count"
    :data-msc-seed="result.snapshot.seed"
    :data-msc-operator="result.snapshot.operator"
    :data-msc-orientation="result.snapshot.orientation"
  />
  <p v-if="errorText" role="status" v-bind="result.snapshot ? {} : $attrs">{{ errorText }}</p>
</template>
