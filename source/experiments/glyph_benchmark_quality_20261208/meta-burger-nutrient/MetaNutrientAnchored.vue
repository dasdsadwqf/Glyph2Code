<script setup lang="ts">
import { computed } from 'vue'
import MetaBurgerGlyph from '../../../tools/glyph-review/glyph-reproduction/MetaBurgerGlyph.vue'
import type { BurgerData } from '../../../tools/glyph-review/glyph-reproduction/meta-burger.ts'

const props = defineProps<{
  template: Pick<BurgerData, 'parts' | 'sugarRole'>
  nutrients: NonNullable<BurgerData['nutrients']>
  lettuce: number
  bacon: number
  sugar: number
}>()
const values = computed(() => ({ ...props.template, nutrients: props.nutrients }))
const counts = computed(() => [1, props.lettuce, props.bacon, 1])
</script>

<template>
  <MetaBurgerGlyph :values="values" :counts="counts" :sugar="sugar" />
</template>
