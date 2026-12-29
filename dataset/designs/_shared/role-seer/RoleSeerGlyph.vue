<script setup lang="ts">
import { computed } from 'vue'
import { roleSeerGeometry, roleSeerRingPath, type RoleSeerData, type RoleSeerDisplay } from './role-seer'

const props = defineProps<{ data: RoleSeerData }>()
const labels = {
  bars: 'RoleSeer role metric distribution glyph',
  incoming: 'RoleSeer incoming role glyph',
  rings: 'RoleSeer role transition ring glyph',
}
let lastValid: RoleSeerDisplay | null = null
const snapshot = computed(() => {
  try {
    lastValid = roleSeerGeometry(props.data)
    return { display: lastValid, valid: true }
  } catch {
    return { display: lastValid, valid: false }
  }
})
</script>

<template>
  <svg v-if="snapshot.display" :viewBox="`0 0 ${snapshot.display.frame.join(' ')}`"
    role="img" :aria-label="labels[snapshot.display.variant]" :data-role-seer="snapshot.display.variant"
    :data-role-seer-valid="snapshot.valid" :data-input-kind="props.data.inputKind">
    <g v-for="(mark, i) in snapshot.display.marks" :key="i" :data-role-seer-mark="mark.role"
      :fill="mark.fill" :fill-opacity="mark.fillOpacity" :stroke="mark.stroke" :stroke-width="mark.width"
      :opacity="mark.opacity">
      <circle v-if="mark.kind === 'circle'" :cx="mark.center[0]" :cy="mark.center[1]" :r="mark.radius" />
      <path v-else-if="mark.kind === 'annulus'" :d="roleSeerRingPath(mark)" />
      <polygon v-else-if="mark.kind === 'polygon'" :points="mark.points.map(point => point.join(',')).join(' ')"
        stroke-linejoin="round" />
      <line v-else-if="mark.kind === 'segment'" :x1="mark.from[0]" :y1="mark.from[1]"
        :x2="mark.to[0]" :y2="mark.to[1]" />
      <rect v-else :x="mark.corner[0]" :y="mark.corner[1]" :width="mark.size[0]" :height="mark.size[1]" />
    </g>
  </svg>
  <p v-if="!snapshot.valid" role="status">RoleSeer Input cannot be rendered</p>
</template>
