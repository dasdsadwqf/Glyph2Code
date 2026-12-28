<script setup lang="ts">
import { computed, useId } from 'vue';
import { baobabClasses, shareSegments, splitRanks, streamLayers, type BaobabData } from '../_shared/baobab';

const props = defineProps<{ data: BaobabData }>();
const id = useId();
const weights = computed(() => props.data.mode === 'node' ? shareSegments(props.data.weights, props.data.bar[2]) : []);
const rank = computed(() => props.data.mode === 'rank' ? splitRanks[props.data.rank - 1] : null);
const layers = computed(() => props.data.distribution ? streamLayers(props.data.distribution) : []);
</script>

<template>
  <svg :viewBox="`0 0 ${data.reference[2]} ${data.reference[3]}`" role="img" aria-label="BaobabView 数据 glyph">
    <template v-if="data.mode==='node'">
      <rect v-if="data.distribution" :x="data.card[0]" :y="data.card[1]+data.card[3]-1"
        :width="data.card[2]" :height="Math.max(0,data.reference[3]-data.card[1]-data.card[3]-9)"
        rx="5" fill="#f0f1f1" stroke="#c2c1c2" />
      <rect :x="data.card[0]" :y="data.card[1]" :width="data.card[2]" :height="data.card[3]"
        rx="5" fill="#f0f1f1" stroke="#c2c1c2" />
      <text v-if="data.title" :x="data.card[0]+data.card[2]/2" :y="data.card[1]+15"
        text-anchor="middle" font-family="Arial, sans-serif"
        :font-size="Math.min(10.8, (data.card[2]-6) / (data.title.length * .53))" fill="#231f20">{{ data.title }}</text>
      <g :transform="`translate(${data.bar[0]} ${data.bar[1]})`">
        <template v-for="entry in weights" :key="entry.kind">
          <rect :x="entry.x" :width="entry.width" :height="data.bar[3]"
            :fill="baobabClasses[entry.kind][1]" :data-class-share="entry.kind" />
          <text v-if="entry.width >= 20" :x="entry.x + entry.width/2" :y="data.bar[3]+4.3"
            text-anchor="middle" font-size="3.6" fill="#231f20">{{ baobabClasses[entry.kind][0] }}</text>
        </template>
      </g>
    </template>
    <template v-else-if="rank">
      <defs>
        <pattern :id="`${id}-hatch`" :width="rank.pitch" :height="rank.pitch" patternUnits="userSpaceOnUse">
          <path :d="`M0 0 L${rank.pitch} ${rank.pitch} M0 ${rank.pitch} L${rank.pitch} 0`"
            fill="none" stroke="#24291d" stroke-width="1.2" opacity=".48" />
        </pattern>
      </defs>
      <rect x="12" y="12" :width="data.card[2]-24" :height="data.card[3]-24"
        rx="62" fill="#f0f1f1" :stroke="rank.color" stroke-width="23" data-rank-border />
      <rect x="12" y="12" :width="data.card[2]-24" :height="data.card[3]-24"
        rx="62" fill="none" :stroke="`url(#${id}-hatch)`" stroke-width="23" />
      <text :x="data.card[2]/2" y="53" font-size="24" text-anchor="middle" fill="#231f20">{{ data.title }}</text>
    </template>

    <template v-if="data.distribution">
      <defs>
        <clipPath :id="`${id}-plot`">
          <rect :x="data.distribution.frame[0]" :y="data.distribution.frame[1]"
            :width="data.distribution.frame[2]" :height="data.distribution.frame[3]" />
        </clipPath>
      </defs>
      <g :clip-path="`url(#${id}-plot)`">
        <polygon v-for="layer in layers" :key="layer.kind"
          :points="[...layer.top, ...layer.bottom.slice().reverse()].map(point => point.join(',')).join(' ')"
          :fill="baobabClasses[layer.kind][1]" :data-class-stream="layer.kind" />
      </g>
      <template v-if="data.mode==='node'">
        <text :x="data.card[0]+data.card[2]/2" :y="data.distribution.frame[1]-1"
          text-anchor="middle" font-size="3.8" fill="#231f20">{{ data.distribution.attribute }}</text>
        <g v-for="split in data.distribution.splits" :key="split.value">
          <line :x1="split.x" :x2="split.x" :y1="data.distribution.frame[1]" :y2="data.reference[3]-12"
            stroke="#795354" stroke-width=".55" stroke-dasharray="2 2" data-split-position />
          <rect v-for="(histogram, index) in split.bars" :key="index"
            :x="histogram.side < 0 ? split.x-histogram.gap-histogram.extent : split.x+histogram.gap"
            :y="histogram.y" :width="histogram.extent" :height="histogram.height"
            :fill="baobabClasses[histogram.kind][1]" />
          <rect :x="split.x-8" :y="data.reference[3]-17" width="16" height="7" rx="1" fill="#f6e69a" />
          <text :x="split.x" :y="data.reference[3]-12" text-anchor="middle" font-size="4.5" fill="#231f20">{{ split.value }}</text>
        </g>
      </template>
    </template>
  </svg>
</template>
