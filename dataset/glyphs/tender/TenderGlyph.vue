<script setup lang="ts">
import { computed } from 'vue';
import { tenderFill, tenderMaterials, tenderMesh, type TenderData } from '../_shared/tender';

const props = defineProps<{ values: TenderData }>();
const mesh = computed(() => tenderMesh(props.values));
const materials = computed(() => tenderMaterials(props.values));
const faces = computed(() => mesh.value.map(face => ({
  ...face, fill: tenderFill(materials.value[face.member].base,face.shade),
})));
</script>

<template>
  <svg class="semantic-glyph" viewBox="-49 -49 98 98" role="img" aria-label="Tender 张量对">
    <g v-if="materials[0].halo" data-tender-halo>
      <polygon v-for="(face, index) in mesh" :key="index" :points="face.points" :fill="materials[face.member].halo"
        :stroke="materials[face.member].halo" stroke-width="4.2" stroke-linejoin="round" />
    </g>
    <polygon v-for="(face, index) in faces" :key="index" :points="face.points" :fill="face.fill"
      :stroke="face.fill" stroke-width=".18" :data-tender-member="face.member" />
  </svg>
</template>
