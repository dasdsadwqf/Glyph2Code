<script setup lang="ts">
import { computed } from 'vue';
import { annularPath } from '../smartadp';
import { hotelCategories, participants, projectHotelRating, usageLabels, type UsageData, type HotelData } from './viscitr';

const props = defineProps<{ values: UsageData | HotelData }>();
const frame = computed(() => props.values.mode === 'hotel'
  ? projectHotelRating(props.values.weights, props.values.ratings, props.values.minimums) : undefined);
const radius = (rating: number) => rating * 9.5;
</script>

<template>
  <svg v-if="values.mode === 'usage'" viewBox="-55 -55 110 110" role="img"
    :aria-label="`${values.participant} usage level ${usageLabels[values.usage]}`" xmlns="http://www.w3.org/2000/svg">
    <circle r="45" :fill="values.usage === 2 ? participants[values.participant] : '#fff'"
      :stroke="participants[values.participant]" stroke-width="6" data-usage-outline />
    <path v-if="values.usage === 1" d="M45 0 A45 45 0 0 1 -45 0Z"
      :fill="participants[values.participant]" data-usage-half />
  </svg>
  <svg v-else-if="frame" viewBox="-52 -52 104 104" role="img" aria-label="ViSCitR hotel rating glyph"
    xmlns="http://www.w3.org/2000/svg">
    <g v-for="sector in frame.sectors" :key="sector.index" :data-rating-sector="sector.index">
      <template v-if="frame.sectors.length === 1">
        <circle :r="radius(sector.rating)" :fill="hotelCategories[sector.index].color" data-hotel-extent />
        <circle :r="radius(sector.minimum)" :fill="hotelCategories[sector.index].pale" data-hotel-minimum />
      </template>
      <template v-else>
        <path v-if="sector.rating > 0" :d="annularPath(0, 0, radius(sector.rating), 0, sector.start, sector.end)"
          :fill="hotelCategories[sector.index].color" data-hotel-extent />
        <path v-if="sector.minimum > 0" :d="annularPath(0, 0, radius(sector.minimum), 0, sector.start, sector.end)"
          :fill="hotelCategories[sector.index].pale" data-hotel-minimum />
      </template>
    </g>
    <text v-if="values.showAverage && frame.average !== null" data-hotel-average text-anchor="middle"
      dominant-baseline="central" font-family="Arial, sans-serif" font-size="23" fill="#1d1e1e">{{ frame.average.toFixed(1) }}</text>
  </svg>
</template>
