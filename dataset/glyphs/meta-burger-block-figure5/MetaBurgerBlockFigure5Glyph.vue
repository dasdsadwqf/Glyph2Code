<script setup lang="ts">
import { computed } from 'vue';
import MetaBurgerGlyph from '../_shared/MetaBurgerGlyph.vue';
import { figure5BlockBurger, type Figure5BlockValues } from '../_shared/meta-burger';

const props = defineProps<{ data: Figure5BlockValues }>();
const values = computed(() => figure5BlockBurger(props.data));
</script>

<template>
  <MetaBurgerGlyph :values="values" :counts="[]" :sugar="1" />
</template>
