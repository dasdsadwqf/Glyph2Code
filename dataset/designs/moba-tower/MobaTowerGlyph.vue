<script setup lang="ts">
import { computed } from 'vue'
import { mobaTowerMarks, type MobaTowerInput } from './moba-tower'

const props = defineProps<{ data: MobaTowerInput; autoExtent?: boolean }>()
const marks = computed(() => mobaTowerMarks(props.data))
const primary = computed(() => marks.value.at(-1)!)
const viewport = computed(() => {
  const { frame, width, height, borderWidth } = props.data.layout
  if (!props.autoExtent) return [0, 0, ...frame]

  const line = borderWidth / 2
  let [left, top, right, bottom] = [0, 0, ...frame]
  for (const mark of marks.value) {
    left = Math.min(left, mark.left - line)
    top = Math.min(top, mark.top - line)
    right = Math.max(right, mark.left + width + line)
    bottom = Math.max(bottom, mark.top + height + line)
  }
  return [left, top, right - left, bottom - top]
})
const platformDentils = Array.from({ length: 11 }, (_, index) => 1.45 + index * 1.83)
function pictogram({left, top}: {left: number; top: number}) {
  const { width, height, pictogramScale = 1 } = props.data.layout
  const inset = (1 - pictogramScale) / 2
  return `translate(${left + width * inset} ${top + height * inset}) scale(${width * pictogramScale / 22} ${height * pictogramScale / 22})`
}
</script>

<template>
  <svg :viewBox="viewport.join(' ')" role="img" aria-label="MOBA beacon capture glyph" overflow="hidden"
       :data-team="primary.team ?? 'unknown'" :data-time="primary.timeSeconds ?? 'unknown'" :data-event-id="primary.eventId"
       :data-center-x="primary.center[0]" :data-center-y="primary.center[1]" :data-marks="marks.length">
    <title>Beacon capture · {{ primary.team ?? 'Unknown capturing team' }}</title>
    <rect :x="viewport[0]" :y="viewport[1]" :width="viewport[2]" :height="viewport[3]" :fill="data.layout.backgroundColor" />
    <g v-for="geometry in marks" :key="geometry.eventId" :data-moba-tower-event="geometry.eventId">
    <line v-if="geometry.connector" :x1="geometry.connector.x" :x2="geometry.connector.x"
          :y1="geometry.connector.y1" :y2="geometry.connector.y2" :stroke="geometry.ink"
          :stroke-width="data.layout.borderWidth / 2" data-moba-tower-connector />
    <rect :x="geometry.left" :y="geometry.top" :width="data.layout.width" :height="data.layout.height"
          :fill="data.layout.cardColor" :stroke="geometry.ink" :stroke-width="data.layout.borderWidth"
          :stroke-dasharray="geometry.team === null ? '2 1' : undefined" data-moba-tower-frame />
    <g :transform="pictogram(geometry)" :fill="data.layout.symbolColor" data-moba-tower-picture>
      <g data-moba-symbol="platform">
        <rect x=".92" y="17.05" width="20.16" height="4.1" />
        <rect v-for="x in platformDentils" :key="x" :x="x" y="16.23" width=".78" height="1.1" />
      </g>
      <path data-moba-symbol="tower" fill-rule="evenodd"
            d="M10.75 17.35l.99-9.93h-.73v-.95l3.95-2.14 4.14 2.14v.95h-.7l.99 9.93z
               M12.9 7.55v2.12h4.23V7.55z" />
      <path data-moba-symbol="heart"
            d="M5.46 14.64c-1.07-.73-4.13-3.12-4.13-4.97 0-1.38 1.08-2.3 2.28-2.3
               .88 0 1.44.42 1.85.97.45-.55 1.03-.97 1.87-.97 1.22 0 2.26.92 2.26 2.3
               0 1.85-3.11 4.24-4.13 4.97z" />
      <path data-moba-symbol="sparkle" fill-opacity=".94"
            d="M5.25 1.19l.35.73.77.35-.77.35-.35.77-.35-.77-.73-.35.73-.35z
               M7.68 3.54l.51 1.09 1.08.51-1.08.51-.51 1.09-.51-1.09-1.08-.51 1.08-.51z" />
    </g>
    </g>
  </svg>
</template>
