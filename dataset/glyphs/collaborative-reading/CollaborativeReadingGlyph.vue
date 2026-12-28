<script setup lang="ts">
import { computed } from 'vue'
import { collaborativeReadingGeometry, type CollaborativeReadingInput } from './collaborative-reading'

const props = defineProps<{ data: CollaborativeReadingInput }>()
const result = computed(() => {
  try { return { glyph: collaborativeReadingGeometry(props.data), error: null } }
  catch (e) { return { glyph: null, error: e instanceof Error ? e.message : String(e) } }
})
const stateLabel = {legend:'图例',read:'已读',unread:'未读',unknown:'未知'}
</script>

<template>
  <svg v-if="result.glyph" :viewBox="`0 0 ${result.glyph.layout.frame.join(' ')}`" role="img" overflow="hidden"
    aria-label="文档协作阅读状态" data-collaborative-reading :data-input-kind="data.inputKind"
    :data-reading-state="result.glyph.state" :data-view-rotation="result.glyph.rotation">
    <g v-for="item in result.glyph.triangles" :key="item.id">
      <polygon :points="item.points.map(p=>p.join(',')).join(' ')" :fill="item.color" :fill-opacity="item.opacity"
        :data-reading-id="item.id" :data-seat="item.seat" :data-display-seat="item.displaySeat" :data-reader-state="item.state">
        <title>{{ item.id }} {{ stateLabel[item.state] }}</title>
      </polygon>
      <text v-if="item.state==='unknown'" :x="item.note[0]" :y="item.note[1]" fill="#333333" text-anchor="middle"
        dominant-baseline="middle" font-family="Arial,sans-serif" :font-size="result.glyph.layout.side*.14"
        aria-label="阅读状态未知">?</text>
    </g>
  </svg>
  <p v-else role="alert">{{ result.error }}</p>
</template>
