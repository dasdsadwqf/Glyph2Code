<script setup lang="ts">
import { computed, useTemplateRef, watchPostEffect } from 'vue'
import type { TacPrintData } from '../../../tools/glyph-review/glyph-reproduction/tacprint'
import {
  planTacPrintFig5fPublication,
  renderTacPrintFig5fPublication,
  type TacPrintFig5fPublication,
} from '../../../tools/glyph-review/glyph-reproduction/tacprint-fig5f-publication'

defineOptions({ name: 'TacPrintFig5fScoped' })
type Inputs = Record<TacPrintData['groups'][number]['family'], { summary: number; cells: number[] }[]>
const props = defineProps<{
  data: TacPrintData & Inputs
  profile: TacPrintFig5fPublication
}>()

const canvas = useTemplateRef<HTMLCanvasElement>('figure')
const plan = computed(() => {
  const groups = props.data.groups.map(group => ({
    ...group,
    tasks: group.tasks.map((task, index) => {
      const entry = props.data[group.family][index]
      return { ...task, summary: entry.summary, values: entry.cells }
    }),
  }))
  return planTacPrintFig5fPublication({ ...props.data, groups }, props.profile)
})

watchPostEffect(() => {
  if (!canvas.value) return
  const [width, height] = plan.value.filter.outputSize
  canvas.value.width = width
  canvas.value.height = height
  const context = canvas.value.getContext('2d', { alpha: false })
  if (!context) throw Error('TacPrint 需要 Canvas 2D')
  const data = new ImageData(width, height)
  data.data.set(renderTacPrintFig5fPublication(plan.value, false))
  context.putImageData(data, 0, 0)
})
</script>

<template>
  <canvas ref="figure" role="img" aria-label="TacPrint 图5F 展开的任务注意力视图" />
</template>
