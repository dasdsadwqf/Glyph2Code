<script setup lang="ts">
import { computed } from 'vue'

type Pair = [number, number]
type Frame = [number, number, number, number]
type Appearance = { frame: Frame; anchor: Pair; scale: number }
type Swatch = { fill: string; opacity: number }
type Disk = Appearance & {
  mode: 'indirect'; baseRadius: number; fill: string
}
type Stack = Appearance & {
  mode: 'stack'; width: number; height: number; step: number; leftInset: number;
  topInset: number; bottomInset: number; rightInset: number; border: number;
  borderColor: string; venueMatch: Swatch; coauthorMatch: Swatch; unmatched: Swatch;
}
type Mark = { relativeRadius: number } | { sameVenue: boolean; sharedCoauthors: boolean[] }
const props = defineProps<{ record: Mark; options: Disk | Stack }>()

const disk = computed(() =>
  props.options.mode === 'indirect' && 'relativeRadius' in props.record
    ? { radius: props.record.relativeRadius * props.options.baseRadius, fill: props.options.fill }
    : null,
)
const stack = computed(() => {
  const appearance = props.options
  if (appearance.mode !== 'stack' || !('sameVenue' in props.record)) return null
  const venue = props.record.sameVenue ? appearance.venueMatch : appearance.unmatched
  const coauthors = props.record.sharedCoauthors.map(shared =>
    shared ? appearance.coauthorMatch : appearance.unmatched,
  )
  return {
    appearance,
    rows: [venue, ...coauthors],
    frameHeight: appearance.topInset + coauthors.length * appearance.step +
      appearance.height + appearance.bottomInset,
  }
})
</script>

<template>
  <svg :viewBox="options.frame.join(' ')" role="img" aria-label="NameClarifier evidence mark">
    <g :transform="`translate(${options.anchor.join(' ')}) scale(${options.scale})`">
      <circle v-if="disk && disk.radius > 0" data-ic-disk="" cx="0" cy="0" :r="disk.radius" :fill="disk.fill" />
      <template v-if="stack">
        <rect v-for="(row, index) in stack.rows" :key="index" :data-paper-role="index ? 'coauthor' : 'venue'"
          x="0" :y="index * stack.appearance.step" :width="stack.appearance.width"
          :height="stack.appearance.height" :fill="row.fill" :fill-opacity="row.opacity" />
        <rect data-paper-frame="" :x="-stack.appearance.leftInset" :y="-stack.appearance.topInset"
          :width="stack.appearance.leftInset + stack.appearance.width + stack.appearance.rightInset"
          :height="stack.frameHeight" fill="none" :stroke="stack.appearance.borderColor" :stroke-width="stack.appearance.border" />
      </template>
    </g>
  </svg>
</template>
