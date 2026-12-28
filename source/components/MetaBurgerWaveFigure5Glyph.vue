<script setup lang="ts">
import { computed } from 'vue';
import MetaBurgerGlyph from './MetaBurgerGlyph.vue';
import { figure5WaveBurger, type Figure5WaveValues } from './meta-burger';

const props = defineProps<{ data: Figure5WaveValues }>();
const values = computed(() => figure5WaveBurger(props.data));
</script>

<template>
  <MetaBurgerGlyph :values="values" :counts="[]" :sugar="1" />
</template>
