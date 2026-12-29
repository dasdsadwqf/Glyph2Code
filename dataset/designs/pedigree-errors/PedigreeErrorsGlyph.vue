<script setup lang="ts">
import {computed} from 'vue'
import {pedigreeErrorsGeometry, type PedigreeErrorsInput} from './pedigree-errors'
import {
  pedigreePublication, pedigreePublicationDigitTransform, pedigreePublicationDigits, pedigreePublicationDividers,
} from './pedigree-errors-publication'

const props = defineProps<{data:PedigreeErrorsInput}>()
const model = computed(() => {
  try { return {glyph:pedigreeErrorsGeometry(props.data),error:null} }
  catch (error) { return {glyph:null,error:error instanceof Error ? error.message : String(error)} }
})
const published = computed(() => props.data.layout.publication === pedigreePublication)
const cells = computed(() => published.value ? pedigreePublicationDigits(model.value.glyph?.count ?? null) : null)
</script>

<template>
  <svg v-if="model.glyph" :viewBox="`0 0 ${data.layout.frame.join(' ')}`" role="img"
    aria-label="Offspring genotype errors" data-pedigree-errors :data-input-kind="data.inputKind" :data-state="model.glyph.state">
    <g v-if="model.glyph.fills" :data-offspring-count="model.glyph.count ?? 'unknown'">
      <polygon :points="model.glyph.geometry.sire" :fill="model.glyph.fills.sire" data-pedigree-role="sire"
        :data-error-fraction="model.glyph.values.sire ?? 'unknown'" />
      <rect v-bind="model.glyph.geometry.band" :fill="model.glyph.fills.novel" data-pedigree-role="novel"
        :data-error-fraction="model.glyph.values.novel ?? 'unknown'" />
      <polygon :points="model.glyph.geometry.dam" :fill="model.glyph.fills.dam" data-pedigree-role="dam"
        :data-error-fraction="model.glyph.values.dam ?? 'unknown'" />
      <g v-if="published && data.inputKind === 'display-proxy'" data-pedigree-context="dividers">
        <rect v-for="(divider, i) in pedigreePublicationDividers" :key="i" v-bind="divider" />
      </g>
      <g v-if="cells" data-pedigree-role="count" :aria-label="String(model.glyph.count)"
        :transform="pedigreePublicationDigitTransform" shape-rendering="crispEdges">
        <g v-for="({offset, pixels}, i) in cells" :key="i" :transform="`translate(${offset}, 0)`">
          <rect v-for="([x, y, alpha], j) in pixels" :key="j"
            :x="x" :y="y" width="1" height="1" fill="#000000" :fill-opacity="alpha / 255" />
        </g>
      </g>
      <text v-else :transform="`translate(${model.glyph.geometry.label.join(' ')}) scale(${model.glyph.geometry.labelScaleX} 1)`" :font-size="data.layout.fontSize"
        font-family="Arial, sans-serif" text-anchor="middle" dominant-baseline="central" fill="#202020"
        data-pedigree-role="count">{{model.glyph.count ?? '?'}}</text>
    </g>
  </svg>
  <p v-else role="alert">{{model.error}}</p>
</template>
