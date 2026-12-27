<script setup lang="ts">
import { computed, ref, watchPostEffect } from 'vue'
import {
  bombalyticsNativePaint, planBombalyticsPublication, type BombalyticsPublicationRegistration,
} from '../../../tools/glyph-review/glyph-reproduction/bombalytics-publication'
import { sampleSbssKernelGray } from '../../../tools/glyph-review/glyph-reproduction/sbss-kernel-publication-sampling'
import type { BombaData } from '../../../tools/glyph-review/glyph-reproduction/bombalytics-summary'
import iconSource from '../../glyph_reproduction_20261115/bombalytics-summary-20261124-qa/author-icon-paths.json'

type Team = 'A' | 'B'
type Slot = 'full' | 'teamAMetric' | 'teamBMetric' | 'teamAOutcome' | 'teamBOutcome' | 'duration'
type Record = { countA: number; countB: number; topTeam: Team; winner: Team | 'tie'; durationStates: number }
const props = defineProps<{
  record: Record; template: BombaData; registration: BombalyticsPublicationRegistration; auditRole?: Slot
}>()
const surface = ref<HTMLCanvasElement>()
const byCodepoint = { 0xe013: iconSource.icons.win, 0xe014: iconSource.icons.lose, 0xe030: iconSource.icons.tie }
const plan = computed(() => {
  const base = planBombalyticsPublication(props.template, props.registration)
  const record = props.record
  for (const [value, max] of [[record.countA, 152], [record.countB, 152], [record.durationStates, 802]]) {
    if (!Number.isInteger(value) || value < 0 || value > max) throw new RangeError('Invalid Bombalytics count')
  }
  if (!['A', 'B'].includes(record.topTeam) || !['A', 'B', 'tie'].includes(record.winner)) {
    throw new RangeError('Invalid Bombalytics team or outcome')
  }
  const teams: Team[] = record.topTeam === 'A' ? ['A', 'B'] : ['B', 'A']
  const game = { ...base.game, duration: record.durationStates,
    laidBomb: teams.map(team => team === 'A' ? record.countA : record.countB),
    outcomes: teams.map(team => record.winner === 'tie' ? 0 : record.winner === team ? 1 : -1),
  }
  return { ...base, game }
})

function draw(target: CanvasRenderingContext2D) {
  const value = plan.value
  const [width, height] = value.nativeImageSize
  const context = new OffscreenCanvas(width, height).getContext('2d', { alpha: false, willReadFrequently: true })!
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, width, height)
  const { background, icons } = bombalyticsNativePaint(value, props.auditRole ?? 'full')
  const group = new DOMParser().parseFromString(background, 'image/svg+xml').querySelector('g')!
  const matrix = new DOMMatrix(group.getAttribute('transform')!.slice(7, -1).split(' ').map(Number))
  const num = (node: Element, name: string) => Number(node.getAttribute(name))
  context.setTransform(matrix)
  for (const item of group.children) {
    const fill = item.getAttribute('fill'), stroke = item.getAttribute('stroke')
    context.globalAlpha = Number(item.getAttribute('opacity') ?? 1)
    context.lineWidth = Number(item.getAttribute('stroke-width') ?? 1)
    if (item.tagName === 'rect') {
      const rect = [num(item, 'x'), num(item, 'y'), num(item, 'width'), num(item, 'height')] as const
      if (rect[2] === 0 || rect[3] === 0) continue
      if (fill && fill !== 'none') {
        context.fillStyle = fill
        context.fillRect(...rect)
      }
      if (stroke && stroke !== 'none') {
        context.strokeStyle = stroke
        context.strokeRect(...rect)
      }
    } else {
      context.strokeStyle = stroke!
      context.beginPath()
      context.moveTo(num(item, 'x1'), num(item, 'y1'))
      context.lineTo(num(item, 'x2'), num(item, 'y2'))
      context.stroke()
    }
  }
  context.globalAlpha = 1
  const iconW = 46, iconH = 47
  const mask = new OffscreenCanvas(iconW, iconH).getContext('2d', { willReadFrequently: true })!
  for (const icon of icons) {
    const item = byCodepoint[icon.codepoint as keyof typeof byCodepoint]
    const scale = icon.size / iconSource.font.unitsPerEm
    const left = Math.floor(matrix.a * icon.x + matrix.e) - 23
    const top = Math.floor(matrix.d * icon.baseline + matrix.f) - 45
    const patch = context.getImageData(left, top, iconW, iconH)
    const coverage = [-1 / 3, 0, 1 / 3].map(offset => {
      mask.resetTransform()
      mask.clearRect(0, 0, iconW, iconH)
      mask.setTransform(matrix.a, 0, 0, matrix.d, matrix.e - left - offset, matrix.f - top)
      mask.translate(icon.x - .5 * item.advanceWidth * scale, icon.baseline)
      mask.scale(scale, -scale)
      mask.fill(new Path2D(item.d))
      return mask.getImageData(0, 0, iconW, iconH).data
    })
    const colors = [1, 3, 5].map(i => Number.parseInt(icon.color.slice(i, i + 2), 16))
    for (let p = 0; p < patch.data.length; p += 4) {
      for (let c = 0; c < 3; c++) {
        const weight = icon.opacity * coverage[c][p + 3] / 255
        patch.data[p + c] = patch.data[p + c] * (1 - weight) + colors[c] * weight
      }
    }
    context.putImageData(patch, left, top)
  }
  const [l, t, r, b] = value.sampling.nativePatch
  const patch = context.getImageData(l, t, r - l, b - t)
  const channels = [0, 1, 2].map(c => sampleSbssKernelGray(value.sampling,
    Uint8Array.from({ length: patch.width * patch.height }, (_, i) => patch.data[i * 4 + c])))
  const output = target.createImageData(...value.sampling.outputSize)
  for (let i = 0; i < output.width * output.height; i++) output.data.set(channels.map(c => c[i]).concat(255), i * 4)
  target.putImageData(output, 0, 0)
}

watchPostEffect(() => {
  const canvas = surface.value
  if (canvas) draw(canvas.getContext('2d', { alpha: false })!)
})
</script>

<template>
  <canvas ref="surface" :width="plan.sampling.outputSize[0]" :height="plan.sampling.outputSize[1]"
    :data-counts="plan.game.laidBomb.join(',')" :data-outcomes="plan.game.outcomes.join(',')"
    :data-duration="plan.game.duration" role="img" aria-label="Bombalytics game summary" />
</template>
