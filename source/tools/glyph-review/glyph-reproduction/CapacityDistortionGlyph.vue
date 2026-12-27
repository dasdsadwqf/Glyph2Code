<script setup lang="ts">
import { ref, shallowRef, watch } from 'vue';
import {
  capacityDistortionGeometry,
  type CapacityDistanceClass,
  type CapacityDistortionData,
  type CapacityDistortionGeometry,
  type CapacityDistortionSectorId,
} from './capacity-distortion';

const props = withDefaults(defineProps<{
  data: CapacityDistortionData;
  selected?: CapacityDistortionSectorId | null;
  showFills?: boolean;
  showOutlines?: boolean;
}>(), { selected: null, showFills: true, showOutlines: true });

const emit = defineEmits<{ select: [id: CapacityDistortionSectorId] }>();
const model = shallowRef<CapacityDistortionGeometry>();
const error = ref('');

const labels: Record<CapacityDistanceClass, string> = {
  contraction: '收缩', expansion: '扩张', neither: '未越过阈值',
};

function sectorLabel(relative: CapacityDistanceClass, absolute: CapacityDistanceClass, count: number | null) {
  return `相对距离${labels[relative]}，绝对距离${labels[absolute]}，计数${count ?? '未知'}`;
}

watch(() => props.data, data => {
  try {
    model.value = capacityDistortionGeometry(data);
    error.value = '';
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
}, { deep: true, immediate: true });
</script>

<template>
  <svg v-if="model" :viewBox="model.viewBox.join(' ')" role="group" aria-label="Capacity 投影失真 glyph"
    :data-input-kind="model.inputKind" :data-count-status="model.status" :data-count-total="model.countTotal">
    <rect :width="model.viewBox[2]" :height="model.viewBox[3]" :fill="model.background" />
    <g v-for="group in model.groups" :key="group.relative" :data-capacity-group="group.relative"
      :data-count-status="group.status" :data-count-total="group.total" :data-radius="group.radius">
      <path v-if="showFills && group.path" :d="group.path" :fill="group.fill" data-capacity-fill />
      <template v-if="showOutlines">
        <path v-for="edge in group.edges" :key="edge.absolute" :d="edge.path" :fill="edge.color"
          :data-capacity-outline="edge.absolute" />
      </template>
      <path v-for="sector in group.sectors" :key="`${sector.id}:${sector.start}`"
        class="capacity-sector-target" :d="sector.path" fill="transparent" role="button" tabindex="0"
        :data-capacity-sector="sector.id" :data-count="sector.count" :aria-pressed="selected === sector.id"
        :aria-label="sectorLabel(group.relative, sector.absolute, sector.count)"
        @click="emit('select', sector.id)" @keydown.enter.prevent="emit('select', sector.id)"
        @keydown.space.prevent="emit('select', sector.id)">
        <title>{{ sectorLabel(group.relative, sector.absolute, sector.count) }}</title>
      </path>
    </g>
  </svg>
  <p v-if="error" role="status" data-capacity-error>{{ error }}</p>
  <p v-else-if="model?.status === 'unknown'" role="status">九个失真类别的计数均未知。</p>
  <p v-else-if="model?.status === 'empty'" role="status">九个失真类别的计数均为 0。</p>
  <p v-else-if="model?.status === 'partial'" role="status">含未知计数的相对距离组没有可计算的半径。</p>
</template>

<style scoped>
.capacity-sector-target {
  cursor: pointer;
  outline: none;
}

.capacity-sector-target:focus-visible,
.capacity-sector-target[aria-pressed="true"] {
  stroke: #154879;
  stroke-width: 2;
  stroke-linejoin: round;
  vector-effect: non-scaling-stroke;
}
</style>
