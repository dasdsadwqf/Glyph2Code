<script setup lang="ts">
import { computed } from 'vue';
import { cartogramChannels, type StateCartogram } from './cartogram';

const props = defineProps<{ data: StateCartogram }>();
const channels = computed(() => cartogramChannels(props.data.starbucksArea, props.data.mcdonaldsShade));
</script>

<template>
  <svg class="shaded-cartogram" :viewBox="`0 0 ${data.frame.join(' ')}`"
    role="img" :aria-label="data.state || 'State-level colored symbol'">
    <rect width="100%" height="100%" fill="white" />
    <circle :cx="data.center[0]" :cy="data.center[1]" :r="channels.radius"
      :fill="channels.fill" stroke="#b1bbae" stroke-width=".85" />
    <text v-if="data.state && channels.radius >= 6" :x="data.center[0]" :y="data.center[1]"
      text-anchor="middle" dominant-baseline="central" font-size="8.25" font-family="Arial,sans-serif"
      fill="#14211a">{{ data.state }}</text>
  </svg>
</template>
