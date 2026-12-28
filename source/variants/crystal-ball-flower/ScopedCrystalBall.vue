<script setup lang="ts">
import { computed, useId } from 'vue'
import { fanSector } from '../../components/biofabric-motif'

type Pair = [number, number]
type Metric = 'npmi' | 'tweetSimilarity' | 'userDiversity' | 'hashtagRatio' | 'linkRatio'
type FlowerRecord = Record<Metric, number> & { tweetCount: number }
type RingRecord = { originDegrees: number; segments: { rank: number; arcWeight: number }[]; label: number }
type Common = {
  frame: Pair; center: Pair; radius: number; centerFill: string; centerStroke: string;
  centerStrokeWidth: number; textFill: string; numberSize: number; fontFamily: string; fontWeight: number;
}
type Flower = Common & {
  kind: 'flower'; petals: { key: Metric; label: string; anchor: Pair }[];
  guideRadii: number[]; guideStroke: string; guideWidth: number; guideDash: string;
  petalPath: string; petalStroke: string; petalFill: string; petalEmptyFill: string; petalWidth: number;
  localFillStart: number; localFillMax: number; localFillHeight: number; labelSize: number; labelWeight: number;
}
type Ring = Common & {
  kind: 'ring'; innerRatio: number; palette: string[]; rimStroke: string; rimWidth: number;
  separatorStroke: string; separatorWidth: number;
}
const props = defineProps<{ record: FlowerRecord | RingRecord; options: Flower | Ring }>()
const clip = useId()
const flower = computed(() => {
  if (props.options.kind !== 'flower' || !('tweetCount' in props.record)) return null
  return { style: props.options, values: props.record }
})
const ring = computed(() => {
  if (props.options.kind !== 'ring' || !('segments' in props.record)) return null
  const { originDegrees, segments, label } = props.record
  const total = segments.reduce((sum, part) => sum + part.arcWeight, 0)
  let start = originDegrees
  const parts = segments.map(part => {
    const angle = 360 * part.arcWeight / total
    const radius = props.options.radius
    const path = segments.length === 1
      ? `M ${radius} 0 A ${radius} ${radius} 0 1 1 ${-radius} 0 A ${radius} ${radius} 0 1 1 ${radius} 0 Z`
      : fanSector(radius, start, angle)
    const output = { rank: part.rank, start, angle, path }
    start += angle
    return output
  })
  return { style: props.options, label, parts }
})
</script>

<template>
  <svg :viewBox="`0 0 ${options.frame.join(' ')}`" role="img" aria-label="CrystalBall evidence glyph">
    <g :transform="`translate(${options.center.join(' ')})`">
      <template v-if="flower">
        <g :transform="`scale(${options.radius})`">
          <circle v-for="r in flower.style.guideRadii" :key="r" :r="r" data-source-guide="" fill="none"
            :stroke="flower.style.guideStroke" :stroke-width="flower.style.guideWidth"
            :stroke-dasharray="flower.style.guideDash" />
          <defs><clipPath :id="clip"><path :d="flower.style.petalPath" /></clipPath></defs>
          <g v-for="(petal,i) in flower.style.petals" :key="petal.key" :transform="`rotate(${i*72})`" :data-metric="petal.key">
            <path :d="flower.style.petalPath" :fill="flower.style.petalEmptyFill" />
            <rect :clip-path="`url(#${clip})`" data-metric-fill=""
              :x="flower.style.localFillStart" :y="-flower.style.localFillHeight/2"
              :height="flower.style.localFillHeight" :width="flower.style.localFillMax * flower.values[petal.key]"
              :fill="flower.style.petalFill" />
            <path :d="flower.style.petalPath" fill="none"
              :stroke="flower.style.petalStroke" :stroke-width="flower.style.petalWidth" />
          </g>
          <circle r="1" data-center="" :fill="options.centerFill" :stroke="options.centerStroke"
            :stroke-width="options.centerStrokeWidth" />
        </g>
        <text data-number="" text-anchor="middle" dominant-baseline="central" :font-family="options.fontFamily"
          :font-size="options.numberSize" :font-weight="options.fontWeight" :fill="options.textFill">{{ flower.values.tweetCount }}</text>
      </template>
      <template v-if="ring">
        <path v-for="(part,i) in ring.parts" :key="i" data-date-arc="" :data-rank="part.rank" :data-start="part.start"
          :data-extent="part.angle" :d="part.path" :fill="ring.style.palette[part.rank]"
          :stroke="ring.parts.length === 1 ? 'none' : ring.style.separatorStroke"
          :stroke-width="ring.style.separatorWidth" />
        <circle :r="options.radius" data-rim="" fill="none" :stroke="ring.style.rimStroke" :stroke-width="ring.style.rimWidth" />
        <circle :r="options.radius * ring.style.innerRatio" data-center="" :fill="options.centerFill"
          :stroke="options.centerStroke" :stroke-width="options.centerStrokeWidth" />
        <text data-number="" text-anchor="middle" dominant-baseline="central" :font-family="options.fontFamily"
          :font-weight="options.fontWeight" :font-size="options.numberSize"
          :fill="options.textFill">{{ ring.label }}</text>
      </template>
    </g>
    <template v-if="flower">
      <text v-for="petal in flower.style.petals" :key="petal.key" data-metric-label=""
        :x="petal.anchor[0]" :y="petal.anchor[1]" text-anchor="middle" dominant-baseline="central"
        :fill="options.textFill" :font-family="options.fontFamily" :font-size="flower.style.labelSize"
        :font-weight="flower.style.labelWeight">{{ petal.label }}</text>
    </template>
  </svg>
</template>
