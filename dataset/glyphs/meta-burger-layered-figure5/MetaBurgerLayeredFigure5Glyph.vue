<script setup lang="ts">
import { computed } from 'vue';
import MetaBurgerGlyph from '../_shared/MetaBurgerGlyph.vue';
import { figure5LayeredBurger, type Figure5LayeredValues } from '../_shared/meta-burger';

const props = defineProps<{ data: Figure5LayeredValues }>();
const values = computed(() => figure5LayeredBurger(props.data));
</script>

<template>
  <MetaBurgerGlyph :values="values" :counts="[]" :sugar="1" />
</template>
