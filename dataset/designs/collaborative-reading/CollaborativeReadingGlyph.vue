<script setup lang="ts">
import { computed } from 'vue'
import { collaborativeReadingGeometry, type CollaborativeReadingInput } from './collaborative-reading'

const props = defineProps<{ data: CollaborativeReadingInput }>()
const result = computed(() => {
  try { return { glyph: collaborativeReadingGeometry(props.data), error: null } }
  catch (e) { return { glyph: null, error: e instanceof Error ? e.message : String(e) } }
})
const stateLabel = {legend:'Legend',read:'Read',unread:'Unread',unknown:'Unknown'}
</script>

<template>
  <svg v-if="result.glyph" :viewBox="`0 0 ${result.glyph.layout.frame.join(' ')}`" role="img" overflow="hidden"
    aria-label="Collaborative document reading status" data-collaborative-reading :data-input-kind="data.inputKind"
    :data-reading-state="result.glyph.state" :data-view-rotation="result.glyph.rotation">
    <g v-for="item in result.glyph.triangles" :key="item.id">
      <polygon :points="item.points.map(p=>p.join(',')).join(' ')" :fill="item.color" :fill-opacity="item.opacity"
        :data-reading-id="item.id" :data-seat="item.seat" :data-display-seat="item.displaySeat" :data-reader-state="item.state">
        <title>{{ item.id }} {{ stateLabel[item.state] }}</title>
      </polygon>
      <text v-if="item.state==='unknown'" :x="item.note[0]" :y="item.note[1]" fill="#333333" text-anchor="middle"
        dominant-baseline="middle" font-family="Arial,sans-serif" :font-size="result.glyph.layout.side*.14"
        aria-label="Unknown reading state">?</text>
    </g>
  </svg>
  <p v-else role="alert">{{ result.error }}</p>
</template>
