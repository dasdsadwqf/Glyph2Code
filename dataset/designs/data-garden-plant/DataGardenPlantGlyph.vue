<script setup lang="ts">
import { ref, shallowRef, watchEffect } from 'vue'
import { dataGardenPlantGeometry, type DataGardenPlantData } from './data-garden-plant'

const props = defineProps<{ data: DataGardenPlantData }>()
const geometry = shallowRef<ReturnType<typeof dataGardenPlantGeometry>>()
const error = ref('')

watchEffect(() => {
  try {
    geometry.value = dataGardenPlantGeometry(props.data)
    error.value = ''
  } catch (problem) {
    error.value = problem instanceof Error ? problem.message : 'Invalid DataGarden input'
  }
})
</script>

<template>
  <svg
    v-if="geometry"
    :viewBox="`0 0 ${geometry.frame.join(' ')}`"
    :aria-label="geometry.day ? `DataGarden Active plant glyph, ${geometry.day}` : 'DataGarden activity plant glyph'"
    :data-input-kind="geometry.inputKind"
    :data-unplaced-count="geometry.unplaced.length"
    role="img"
    data-glyph="data-garden-plant"
    overflow="hidden"
  >
    <polyline
      :points="geometry.spine"
      :stroke="geometry.spineColor"
      :stroke-width="geometry.spineWidth"
      fill="none"
      stroke-linejoin="round"
      stroke-linecap="round"
      data-part="spine"
    />
    <g
      v-for="mark in geometry.symbols"
      :key="mark.id"
      :data-activity-id="mark.id"
      :data-category="mark.category"
      :transform="mark.transform"
    >
      <path
        v-for="shape in mark.shapes"
        :key="shape.d"
        :d="shape.d"
        :fill="shape.fill"
        :stroke="shape.stroke"
        stroke-width="0.5"
        vector-effect="non-scaling-stroke"
      />
    </g>
  </svg>
  <p v-if="error" role="status">{{ error }}</p>
</template>
