<script setup lang="ts">
import { computed, ref, watchPostEffect } from 'vue'
import { wildfirePublicationGeometry, wildfirePublicationPixels } from '../../../tools/glyph-review/glyph-reproduction/wildfire-flame-publication'
import type { WildfireCountRecord } from '../../../tools/glyph-review/glyph-reproduction/wildfire-flame'

const props = defineProps<{ sourceKey: string; record: WildfireCountRecord }>()
const canvas = ref<HTMLCanvasElement>()
const shape = computed(() => wildfirePublicationGeometry(props.sourceKey, props.record))
const raster = computed(() => wildfirePublicationPixels(props.sourceKey, props.record))

watchPostEffect(() => {
  if (!canvas.value) return
  const context = canvas.value.getContext('2d')
  if (!context) throw new Error('Wildfire: canvas context unavailable')
  const { width, height, rgba } = raster.value
  const image = context.createImageData(width, height)
  image.data.set(rgba)
  context.putImageData(image, 0, 0)
  canvas.value.dataset.painted = 'true'
})
</script>

<template>
  <canvas ref="canvas" :width="raster.width" :height="raster.height"
    role="img" aria-label="年均大型野火数量"
    :data-width="shape?.outer[2]" :data-height="shape?.outer[3]"
    :data-baseline="shape && (shape.outer[1]+shape.outer[3])"
    :data-count="record.averageAnnualCount" />
</template>
