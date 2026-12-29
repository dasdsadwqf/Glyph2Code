<script setup lang="ts">
import { computed, useId } from 'vue'
import { noodlesGeometry, type NoodlesData, type NoodlesGeometry } from './noodles'

defineOptions({ inheritAttrs: false })
const props = defineProps<{ data: NoodlesData }>()
const clipId = 'noodles-frame-' + useId()
const stageRimId = clipId + '-stage-rim'
const dotId = (link: number, index: number) => stageRimId + '-' + link + '-' + index

const result = computed<{ snapshot: NoodlesGeometry | null; error: string }>(previous => {
  try {
    return { snapshot: noodlesGeometry(props.data), error: '' }
  } catch (error) {
    return { snapshot: previous?.snapshot ?? null, error: error instanceof Error ? error.message : String(error) }
  }
})
const snapshot = computed(() => result.value.snapshot)
</script>

<template>
  <svg
    v-if="snapshot"
    :class="$attrs.class"
    :viewBox="snapshot.viewBox"
    overflow="hidden"
    role="img"
    aria-label="Noodles graded uncertainty"
    :data-input-kind="snapshot.inputKind"
    :data-state="snapshot.state"
    :data-record-id="snapshot.recordId ?? undefined"
    :data-display-id="snapshot.displayId ?? undefined"
    :data-member-count="snapshot.memberCount ?? undefined"
    :data-known-count="snapshot.knownCount ?? undefined"
    :data-observed-stage-cutoff="snapshot.observedStageCutoff ?? undefined"
    :data-outer-rank-limit="snapshot.outerRankLimit ?? undefined"
    :data-domain-overflow="snapshot.domainOverflow ?? undefined"
  >
    <defs>
      <clipPath :id="clipId" clipPathUnits="userSpaceOnUse">
        <rect :width="snapshot.frame[0]" :height="snapshot.frame[1]" />
      </clipPath>
    </defs>
    <rect :width="snapshot.frame[0]" :height="snapshot.frame[1]" :fill="snapshot.frameBackground" data-layer="background" />
    <g :clip-path="`url(#${clipId})`">
      <g v-if="snapshot.sourceStage" :transform="snapshot.transform ?? undefined" data-layer="placement">
        <defs>
          <radialGradient :id="stageRimId">
            <stop :offset="snapshot.sourceStage.rim.solidUntil" :stop-color="snapshot.sourceStage.rim.fill" />
            <stop offset="1" :stop-color="snapshot.sourceStage.rim.fill" stop-opacity="0" />
          </radialGradient>
        </defs>
        <rect data-layer="source-background" :width="snapshot.layoutFrame[0]" :height="snapshot.layoutFrame[1]"
          :fill="snapshot.style.background" />
        <ellipse data-layer="source-stage-rim" :data-rank="snapshot.sourceStage.rim.rank ?? undefined"
          :cx="snapshot.sourceStage.rim.cx" :cy="snapshot.sourceStage.rim.cy"
          :rx="snapshot.sourceStage.rim.rx" :ry="snapshot.sourceStage.rim.ry" :fill="`url(#${stageRimId})`" />
        <ellipse v-for="disc in snapshot.layers.slice(1)" :key="disc.rank!"
          data-layer="rank-disc" :data-rank="disc.rank ?? undefined"
          :cx="disc.cx" :cy="disc.cy" :rx="disc.rx" :ry="disc.ry" :fill="disc.fill" />
        <g v-for="link in snapshot.sourceStage.connectors" :key="link.id"
          data-layer="source-stage-connector" :data-connector-id="link.id" :data-connector-kind="link.kind">
          <g v-if="link.kind === 'arrow'" :stroke="link.fill" :stroke-width="link.strokeWidth"
            stroke-linecap="round" stroke-linejoin="round" fill="none">
            <polyline :points="link.trunk.map(p => p.join(',')).join(' ')" data-layer="source-stage-connector-trunk" />
            <polyline :points="link.head.map(p => p.join(',')).join(' ')" data-layer="source-stage-connector-head" />
          </g>
          <template v-else-if="link.dots.some(dot => dot.solidUntil !== undefined)">
            <template v-for="(dot, index) in link.dots" :key="index">
              <defs v-if="dot.solidUntil !== undefined">
                <radialGradient :id="dotId(link.id, index)">
                  <stop :offset="dot.solidUntil" :stop-color="dot.fill" />
                  <stop offset="1" :stop-color="dot.fill" stop-opacity="0" />
                </radialGradient>
              </defs>
              <ellipse data-layer="source-stage-connector-dot"
                :cx="dot.center[0]" :cy="dot.center[1]" :rx="dot.semiAxes[0]" :ry="dot.semiAxes[1]"
                :fill="dot.solidUntil === undefined ? dot.fill : `url(#${dotId(link.id, index)})`" />
            </template>
          </template>
          <ellipse v-else v-for="(dot, index) in link.dots" :key="index" data-layer="source-stage-connector-dot"
            :cx="dot.center[0]" :cy="dot.center[1]" :rx="dot.semiAxes[0]" :ry="dot.semiAxes[1]" :fill="dot.fill" />
        </g>
      </g>
      <g v-else :transform="snapshot.transform ?? undefined" data-layer="placement">
        <rect v-if="snapshot.inputKind === 'display-proxy'" data-layer="source-background"
          :width="snapshot.layoutFrame[0]" :height="snapshot.layoutFrame[1]" :fill="snapshot.style.background" />
        <ellipse
          v-for="disc in snapshot.layers"
          :key="disc.rank ?? 'outer-envelope'"
          :data-layer="disc.rank === null ? 'outer-envelope' : 'rank-disc'"
          :data-rank="disc.rank ?? undefined"
          :cx="disc.cx"
          :cy="disc.cy"
          :rx="disc.rx"
          :ry="disc.ry"
          :fill="disc.fill"
        />
      </g>
    </g>
  </svg>
  <p v-if="result.error" class="noodles-glyph-error" role="alert">{{ result.error }}</p>
</template>
