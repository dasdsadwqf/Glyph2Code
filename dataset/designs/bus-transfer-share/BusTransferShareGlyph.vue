<script setup lang="ts">
import { computed } from 'vue';
import { busTransferShareGeometry, type BusTransferShareInput } from './bus-transfer-share';

const props = defineProps<{ data: BusTransferShareInput }>();
const snapshot = computed<{ glyph: ReturnType<typeof busTransferShareGeometry>; kind: BusTransferShareInput['inputKind'] } | undefined>(previous => {
  try {
    return { glyph: busTransferShareGeometry(props.data), kind: props.data.inputKind };
  } catch {
    return previous;
  }
});
const glyph = computed(() => snapshot.value?.glyph);
</script>

<template>
  <svg xmlns="http://www.w3.org/2000/svg" role="img" :aria-label="glyph?.route ? `${glyph.route} Transfer share` : 'Transit transfer share'"
    :viewBox="`0 0 ${glyph?.frame.join(' ') ?? '60 55'}`" overflow="hidden" :data-input-kind="snapshot?.kind"
    :data-bus-transfer-share="glyph?.share" :data-bus-transfer-direction="glyph?.direction ?? 'unknown'"
    :data-state="glyph?.state ?? 'invalid'">
    <rect width="100%" height="100%" fill="white" />
    <template v-if="glyph">
      <g v-if="glyph.context" data-bus-transfer-role="context-connection" shape-rendering="crispEdges">
        <rect v-for="(strip,i) in glyph.context.connectionStrips" :key="i" :x="strip.x" :y="strip.y"
          :width="strip.width" height="1" :fill="strip.fill" />
      </g>
      <circle :cx="glyph.center[0]" :cy="glyph.center[1]" :r="glyph.radius" :fill="glyph.highlightFull ? glyph.highlightColor : glyph.baseColor"
        :data-bus-transfer-role="glyph.highlightFull ? 'route-share' : 'pool-remainder'" />
      <path v-if="glyph.highlight" :d="glyph.highlight" :fill="glyph.highlightColor" data-bus-transfer-role="route-share" />
      <path v-if="glyph.context" :d="glyph.context.d" :stroke="glyph.context.enclosure.color" fill="none"
        :stroke-width="glyph.context.enclosure.width" :stroke-dasharray="glyph.context.enclosure.dash.join(' ')"
        data-bus-transfer-role="context-enclosure" />
      <text v-if="glyph.state === 'unknown'" x="50%" y="50%" text-anchor="middle" dominant-baseline="middle"
        aria-label="Unknown share">?</text>
    </template>
  </svg>
</template>
