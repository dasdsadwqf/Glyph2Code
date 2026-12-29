<script setup lang="ts">
import { computed } from 'vue';
import { contourAxes, contourTicks, type ContourStudyData } from './contourStudy';

const props=defineProps<{data:ContourStudyData}>();
const axes=computed(() => contourAxes(props.data.values,props.data.radius));
const outline=computed(() => axes.value.map(axis => axis.point.join(',')).join(' '));
</script>

<template>
  <svg :viewBox="data.view.join(' ')" preserveAspectRatio="none" role="img" aria-label="Star outline comparison glyph">
    <circle v-for="layer in data.guide==='grid' ? 3 : 0" :key="layer" :r="layer*data.radius/3" fill="none"
      data-grid stroke="#c6c6c6" :stroke-width="data.stroke*.8" />
    <polygon v-if="data.mode!=='lines'" :points="outline" :fill="data.fill?'#121212':'none'"
      stroke="#222" :stroke-width="data.stroke" stroke-linejoin="round" data-contour />
    <g v-if="data.mode!=='outline'" :stroke="data.fill&&data.mode==='combined'?'#f4f4f4':'#272727'" stroke-linecap="round">
      <g v-for="(axis,i) in axes" :key="i">
        <line :x2="axis.point[0]" :y2="axis.point[1]" :stroke-width="data.stroke" :data-spoke="i" />
        <template v-if="data.guide==='ticks'">
          <line v-for="([a,b],j) in contourTicks(axis,data.radius)" :key="j" :x1="a[0]" :y1="a[1]" :x2="b[0]" :y2="b[1]"
            :stroke-width="data.stroke*.82" :data-tick="i" />
        </template>
      </g>
    </g>
    <circle v-else-if="!data.fill" :r="data.stroke" fill="#242424" />
  </svg>
</template>
