<script setup lang="ts">
import {computed, useId} from 'vue';
import {schoolCapacityGeometry, schoolCapacityOriginalPublication, type SchoolCapacityData} from './school-capacity';
import SchoolCapacityPublicationGlyph from './SchoolCapacityPublicationGlyph.vue';
import type {SchoolCapacityPublicationProfile} from './school-capacity-publication';

const props = defineProps<{data: SchoolCapacityData; source?: SchoolCapacityData; publication?: SchoolCapacityPublicationProfile}>();
const blurId = useId();
const result = computed(() => {
  try {
    return {g: schoolCapacityGeometry(props.data), error: ''};
  } catch (error) {
    return {g: null, error: error instanceof Error ? error.message : String(error)};
  }
});
const original = computed(() => schoolCapacityOriginalPublication(props.data, props.source, props.publication));
</script>
<template>
  <p v-if="result.error" role="status">{{result.error}}</p>
  <SchoolCapacityPublicationGlyph v-else-if="original" :profile="original" />
  <svg v-else :viewBox="result.g!.viewBox.join(' ')" role="img" aria-label="School capacity glyph" :data-school-id="result.g!.schoolId" :data-occupied="result.g!.occupiedFraction" :data-overflow="result.g!.overflow"><title>{{result.g!.schoolId}} · {{result.g!.overflow?'Over capacity':'Within capacity'}} · {{result.g!.occupiedFraction}}</title><defs v-if="data.softness"><filter :id="blurId" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB"><feGaussianBlur :stdDeviation="data.softness"/></filter></defs><rect width="100%" height="100%" :fill="data.background"/><g :filter="data.softness?`url(#${blurId})`:undefined"><circle v-bind="result.g!.body" :fill="result.g!.color" data-school-fill/><circle v-if="result.g!.fullVacancy" v-bind="result.g!.body" :fill="data.vacancyColor" data-school-empty/><path v-else-if="result.g!.vacancyPath" :d="result.g!.vacancyPath" :fill="data.vacancyColor" data-school-vacancy/><circle v-bind="result.g!.body" fill="none" :stroke="data.outlineColor" :stroke-width="data.strokeWidth" :stroke-opacity="data.strokeOpacity??1" data-school-outer/><circle v-if="result.g!.capacityRing" v-bind="result.g!.capacity" fill="none" :stroke="data.outlineColor" :stroke-width="data.innerStrokeWidth" :stroke-opacity="data.innerStrokeOpacity??1" data-school-capacity/></g></svg></template>
