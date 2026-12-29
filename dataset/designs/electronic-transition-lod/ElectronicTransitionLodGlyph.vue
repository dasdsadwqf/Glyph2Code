<script setup lang="ts">
import { computed, ref, shallowRef, watchEffect } from 'vue'
import { electronicTransitionGeometry, type ElectronicTransitionData } from './electronic-transition-lod'
import { electronicTransitionLodPublication } from './electronic-transition-lod-publication'

const props = defineProps<{ data: ElectronicTransitionData; publicationSourceKey?: string }>()
const publication = computed(() => electronicTransitionLodPublication(props.data, props.publicationSourceKey))
const geometry = shallowRef<ReturnType<typeof electronicTransitionGeometry>>()
const error = ref('')
const ink = (gray: number) => `rgb(${gray}, ${gray}, ${gray})`
watchEffect(() => {
  try {
    geometry.value = electronicTransitionGeometry(props.data)
    error.value = ''
  } catch (problem) {
    error.value = problem instanceof Error ? problem.message : 'Invalid electron transition input'
  }
})
</script>

<template>
  <svg
    v-if="geometry"
    :viewBox="`0 0 ${geometry.frame.join(' ')}`"
    :aria-label="`Electron transition cluster glyph, Hierarchy level ${geometry.level}`"
    :data-input-kind="geometry.inputKind"
    :data-state="geometry.state"
    :data-level="geometry.level"
    role="img"
    data-glyph="electronic-transition-lod"
    overflow="hidden"
  >
    <g data-transition-role="links">
      <path
        v-for="(band, i) in geometry.ribbons"
        :key="'band-' + i"
        :d="band.path"
        :data-hole="band.holeGroup"
        :data-particle="band.particleGroup"
        stroke="#737373"
        stroke-width=".45"
        fill="#d9d9d9"
        fill-opacity=".3"
      />
      <path
        v-for="(guide, i) in geometry.guides"
        :key="'guide-' + i"
        :d="`M ${guide.from.join(' ')} C ${guide.control1.join(' ')} ${guide.control2.join(' ')} ${guide.to.join(' ')}`"
        :stroke="ink(guide.gray)"
        :stroke-width="guide.width"
        fill="none"
      />
    </g>
    <g data-transition-role="whiskers">
      <g v-for="(group, i) in geometry.whiskers" :key="i">
        <line
          v-for="(line, j) in group"
          :key="j"
          :x1="line.from[0]"
          :y1="line.from[1]"
          :x2="line.to[0]"
          :y2="line.to[1]"
          :stroke="ink(line.gray)"
          :stroke-width="line.width"
          :data-side="line.side"
          :data-group="line.groupId"
        />
      </g>
    </g>
    <g data-transition-role="bars">
      <rect
        v-for="bar in geometry.bars"
        :key="bar.id"
        :x="bar.box[0]"
        :y="bar.box[1]"
        :width="bar.box[2]"
        :height="bar.box[3]"
        :fill="ink(bar.gray)"
        :data-side="bar.side"
        :data-group="bar.groupId"
      />
    </g>
    <text
      v-if="geometry.state === 'unknown'"
      :x="geometry.frame[0] / 2"
      :y="geometry.frame[1] / 2"
      :font-size="Math.min(...geometry.frame) * .3"
      text-anchor="middle"
      fill="#666666"
    >?</text>
    <g v-if="publication" data-transition-publication shape-rendering="crispEdges" aria-hidden="true">
      <rect v-for="(rect, index) of publication" :key="index" v-bind="rect" />
    </g>
  </svg>
  <p v-if="error" role="status">{{ error }}</p>
</template>
