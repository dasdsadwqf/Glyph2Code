<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import FpsseerDistributionGlyph from './FpsseerDistributionGlyph.vue'
import type { FpsseerDistributionData } from './fpsseer-distribution'
import { renderFpsseerPublication, type FpsseerPublication } from './fpsseer-publication'

const props = defineProps<{data: FpsseerDistributionData; printing?: FpsseerPublication}>()
const canvas = ref<HTMLCanvasElement>()
const frame = computed(() => {
  if (!props.printing || props.data.inputKind !== 'display-proxy') return null
  try { return renderFpsseerPublication(props.data, props.printing) }
  catch { return null }
})
watch([canvas,frame], ([node,image]) => {
  if (node && image) node.getContext('2d')?.putImageData(new ImageData(new Uint8ClampedArray(image.rgba),image.width,image.height),0,0)
},{flush:'post'})
</script>

<template>
  <canvas v-if="frame" ref="canvas" :width="frame.width" :height="frame.height" role="img"
          :aria-label="data.options.mode === 'absolute' ? 'Published FPSSeer absolute frame rate distribution' : 'Published FPSSeer cumulative frame rate distribution'"
          data-fpsseer-publication />
  <FpsseerDistributionGlyph v-else :data="data" />
</template>
