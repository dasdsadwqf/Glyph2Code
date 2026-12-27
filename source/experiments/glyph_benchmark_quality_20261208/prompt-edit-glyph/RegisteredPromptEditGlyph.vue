<script setup lang="ts">
import { computed, ref, watchPostEffect } from 'vue'
import {
  promptEditPublicationPixels, type PromptEditPublication,
} from '../../../tools/glyph-review/glyph-reproduction/prompt-edit-publication'

type Action = 'insert' | 'remove' | 'change'
type Slice = { radiusPx: number; action: Action; included: boolean }
type Input = { firstShare: number; cutoffPx: number | null; slices: [Slice, Slice] }
type Rgb = readonly [number, number, number]
type Paint = (shade: Rgb, alpha: number) => void
const props = defineProps<{ record: Input; publication: PromptEditPublication }>()
const canvas = ref<HTMLCanvasElement>()
const white: Rgb = [255, 255, 255]
const colors = { remove: [205, 48, 51], change: [87, 178, 143] } as const
const full = 2 * Math.PI
const cover = (d: number, width: number) => Math.max(0, Math.min(1, .5 - d / width))

const slices = computed(() => {
  const record = props.record
  if (!Number.isFinite(record.firstShare) || record.firstShare < .15 || record.firstShare > .85
      || record.slices.length !== 2 || (record.cutoffPx !== null && !validRadius(record.cutoffPx))) {
    throw new RangeError('Invalid PrompTHis sector share or threshold')
  }
  return record.slices.map(slice => {
    if (!validRadius(slice.radiusPx) || !['insert', 'remove', 'change'].includes(slice.action)
        || typeof slice.included !== 'boolean') throw new RangeError('Invalid PrompTHis sector')
    const ink = slice.action === 'insert' ? props.publication.disk.ink : colors[slice.action]
    const alpha = record.cutoffPx === null || slice.radiusPx >= record.cutoffPx ? 1 : .1
    return {
      radius: slice.radiusPx, alpha,
      fill: slice.included ? ink : white,
      stroke: slice.included ? white : ink,
    }
  })
})

function validRadius(radius: number) {
  return Number.isFinite(radius) && radius >= 5 && radius <= 12
}

function makePainter() {
  const [first, second] = slices.value as [typeof slices.value[number], typeof slices.value[number]]
  const end = full * props.record.firstShare
  const pub = props.publication
  const { center, outline, softness } = pub.disk
  const divider = pub.divider!
  const rayX = Math.sin(end), rayY = -Math.cos(end)
  return (x: number, dy: number, paint: Paint) => {
    const dx = x - divider.centerX
    const bearing = (Math.atan2(dx, -dy) + full) % full
    const current = bearing < end ? first : second
    const radius = Math.hypot(x - center[0], dy)
    const fillAlpha = cover(radius - current.radius, softness)
    const occupied = current.alpha * fillAlpha
    const edgeOnly = current.alpha * (cover(radius - current.radius - outline, softness) - fillAlpha)
    paint(current.stroke, occupied < 1 ? edgeOnly / (1 - occupied) : 0)
    paint(current.fill, occupied)
    const projection = dx * rayX + dy * rayY
    const leading = dy <= 0 ? Math.abs(dx) : Math.hypot(dx, dy)
    const trailing = projection >= 0 ? Math.abs(dx * rayY - dy * rayX) : Math.hypot(dx, dy)
    paint(current.stroke, current.alpha * fillAlpha *
      cover(Math.min(leading, trailing) - divider.width / 2, divider.softness))
  }
}

watchPostEffect(() => {
  const context = canvas.value?.getContext('2d', { alpha: false })
  if (!context) return
  const publication = { ...props.publication, drawSectors: makePainter() }
  const { width, height, pixels } = promptEditPublicationPixels(publication)
  const image = context.createImageData(width, height)
  image.data.set(pixels)
  context.putImageData(image, 0, 0)
})
</script>

<template>
  <canvas ref="canvas" :width="publication.frame[0]" :height="publication.frame[1]"
    :data-share="record.firstShare" :data-slices="JSON.stringify(slices)"
    role="img" aria-label="PrompTHis 的编辑操作扇区" />
</template>
