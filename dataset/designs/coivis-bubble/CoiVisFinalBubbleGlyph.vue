<script setup lang="ts">
import { computed } from 'vue';
import CoiVisGlyph from '../_shared/coi-vis/CoiVisGlyph.vue';
import type { CoiFeature, CoiVisData } from '../_shared/coivis';

type BubbleFeatureKind = 'attention' | 'load' | 'sync';
type BubbleFeatureLayout = {
  [Kind in BubbleFeatureKind]: Omit<Extract<CoiFeature, { kind: Kind }>, 'value'>;
}[BubbleFeatureKind];
type FeatureGlyph = Extract<CoiVisData, { mode: 'features' }>;
type BubbleLayout = Omit<FeatureGlyph, 'features'> & { features: BubbleFeatureLayout[] };
const props = defineProps<{
  data: { attentionAspect: number; loadHeight: number; clockAngle: number };
  layout: BubbleLayout;
}>();
const bubble = computed<FeatureGlyph>(() => ({
  ...props.layout,
  features: props.layout.features.map(feature => {
    const value = {
      attention: props.data.attentionAspect,
      load: props.data.loadHeight,
      sync: props.data.clockAngle,
    }[feature.kind];
    return { ...feature, value };
  }),
}));
</script>

<template><CoiVisGlyph :data="bubble" /></template>
