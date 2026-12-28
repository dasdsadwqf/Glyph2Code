<script setup lang="ts">
import { computed } from 'vue';
import MetaBurgerGlyph from './MetaBurgerGlyph.vue';
import { figure5PastelBurger, type Figure5PastelValues } from './meta-burger';

const props = defineProps<{ data: Figure5PastelValues }>();
const values = computed(() => figure5PastelBurger(props.data));
</script>

<template>
  <MetaBurgerGlyph :values="values" :counts="[]" :sugar="1" />
</template>
