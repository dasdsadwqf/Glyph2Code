<script setup lang="ts">
import {ref, shallowRef, useId, watch} from 'vue';
import {documentReadStatusGeometry, type DocumentReadStatusData} from './document-read-status';

const props = withDefaults(defineProps<{data: DocumentReadStatusData; showContext?: boolean}>(), {showContext:true});
const uid = useId();
const model = shallowRef<ReturnType<typeof documentReadStatusGeometry>>();
const error = ref('');
watch(() => props.data, data => {
  try {
    model.value = documentReadStatusGeometry(data);
    error.value = '';
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
}, {deep:true, immediate:true});
</script>

<template>
  <svg v-if="model" :viewBox="'0 0 ' + model.frame.join(' ')" role="img" aria-label="Collaborative reading status"
       class="document-read-status" :data-input-kind="model.inputKind"
       :data-owner-orientation-known="model.orientationKnown">
    <defs>
      <filter v-if="model.softness > 0" :id="uid + '-softness'" x="-50%" y="-50%" width="200%" height="200%"
              color-interpolation-filters="sRGB">
        <feGaussianBlur :stdDeviation="model.softness" />
      </filter>
      <template v-for="(rect,i) in model.background" :key="i">
        <linearGradient v-if="typeof rect.fill !== 'string'" :id="uid + '-background-' + i"
                        gradientUnits="userSpaceOnUse" :x1="rect.fill.from[0]" :y1="rect.fill.from[1]"
                        :x2="rect.fill.to[0]" :y2="rect.fill.to[1]">
          <stop v-for="entry in rect.fill.stops" :key="entry.offset" :offset="entry.offset" :stop-color="entry.color" />
        </linearGradient>
      </template>
    </defs>
    <rect v-if="showContext || model.inputKind === 'record'" :width="model.frame[0]" :height="model.frame[1]"
          :fill="model.backdrop" data-document-read-role="background" />
    <g :transform="model.transform || undefined">
      <g :filter="model.softness ? 'url(#' + uid + '-softness)' : undefined">
        <g v-if="showContext" data-document-read-role="screen-context">
          <rect v-for="(rect,i) in model.background" :key="i" :x="rect.bounds[0]" :y="rect.bounds[1]"
                :width="rect.bounds[2]" :height="rect.bounds[3]"
                :fill="typeof rect.fill === 'string' ? rect.fill : 'url(#' + uid + '-background-' + i + ')'" />
        </g>
        <polygon v-for="sector in model.sectors" :key="sector.viewQuarter" :points="sector.points"
                 :fill="sector.fill" :fill-opacity="sector.opacity" :stroke="sector.stroke"
                 :stroke-dasharray="sector.stroke === 'none' ? undefined : '2 2'"
                 :data-quarter="sector.viewQuarter" :data-color-role="sector.role ?? 'unknown'"
                 :data-analyst-id="sector.id ?? 'unknown'" :data-reading-state="sector.state"
                 data-document-read-role="analyst" />
      </g>
    </g>
  </svg>
  <p v-if="error" role="alert">{{ error }}</p>
</template>

<style scoped>
.document-read-status { overflow: hidden; }
</style>
