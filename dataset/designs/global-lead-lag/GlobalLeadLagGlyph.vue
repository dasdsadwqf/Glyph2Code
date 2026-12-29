<script setup lang="ts">
import { computed, useId } from 'vue';
import { globalLeadLagGeometry, type GlobalLeadLagInput } from './global-lead-lag';
import { publicationKeywords } from './global-lead-lag-print-keywords';

const props = defineProps<{ data: GlobalLeadLagInput; publicationSourceKey?: string }>();
const view = computed(() => globalLeadLagGeometry(props.data));
const printWords = computed(() => publicationKeywords(props.data, props.publicationSourceKey));
const clip = 'global-lead-lag-' + useId().replaceAll(':', '');
</script>

<template>
  <svg xmlns="http://www.w3.org/2000/svg" :viewBox="'0 0 '+view.frame.join(' ')"
    role="img" aria-label="Fraction of time an idea leads in a social group" :data-input-kind="data.inputKind"
    :data-lead-lag-total="view.totalTimepoints ?? 'unknown'">
    <rect width="100%" height="100%" fill="white" />
    <defs>
      <clipPath :id="clip"><rect :x="view.plot.x" :y="view.plot.y" :width="view.plot.width"
        :height="view.plot.height" :rx="view.plot.radius" /></clipPath>
    </defs>
    <g :clip-path="'url(#'+clip+')'" data-lead-lag-chart>
      <rect :x="view.plot.x" :y="view.plot.y" :width="view.plot.width" :height="view.plot.height"
        :rx="view.plot.radius" fill="#eff7f9" data-lead-lag-backplate />
      <rect v-for="(bar, index) in view.bars" :key="index" :x="bar.x" :y="bar.y" :width="bar.width"
        :height="bar.height" fill="#73c4d2" data-lead-lag-bar :data-lead-lag-share="bar.ratio ?? 'unknown'"
        :aria-label="view.barLabels[index].text + ' ' + (bar.ratio === null ? 'Unknown' : (bar.ratio*100).toFixed(2)+'%')" />
      <g v-for="(band,index) in view.dividers" :key="index" data-lead-lag-divider>
        <rect :x="band.x" :y="view.plot.y" :width="view.plot.dividerWidth" :height="view.plot.height" fill="#9caeb6" />
        <rect :x="band.x" :y="band.leadingTop" :width="view.plot.dividerWidth/2"
          :height="band.bottom-band.leadingTop" fill="#639da9" />
        <rect :x="band.x+view.plot.dividerWidth/2" :y="band.trailingTop" :width="view.plot.dividerWidth/2"
          :height="band.bottom-band.trailingTop" fill="#639da9" />
      </g>
    </g>
    <rect :x="view.plot.x" :y="view.plot.y" :width="view.plot.width" :height="view.plot.height"
      :rx="view.plot.radius" fill="none" stroke="#537c86" :stroke-width="view.plot.strokeWidth" data-lead-lag-outline />
    <g font-family="Calibri, Arial, sans-serif">
      <text v-for="(label,index) in view.barLabels" :key="'group-'+index" :x="label.x" :y="label.y"
        :font-size="label.size" :text-anchor="label.align" font-weight="700" fill="#537c86" data-lead-lag-label>{{ label.text }}</text>
      <template v-if="printWords">
        <g v-for="word in printWords" :key="word.text" data-lead-lag-keyword data-lead-lag-printed-keyword>
          <title>{{ word.text }}</title>
          <image :x="word.x" :y="word.y" :width="word.width" :height="word.height" :href="word.href" />
        </g>
      </template>
      <template v-else>
        <text v-for="(word,index) in view.keywords" :key="'word-'+index" :x="word.x" :y="word.y"
          :font-size="word.size" :text-anchor="word.align" fill="#010201" data-lead-lag-keyword>{{ word.text }}</text>
      </template>
      <g v-if="view.guide" data-lead-lag-figure-guide>
        <line v-for="(line,index) in view.guide.segments" :key="index" :x1="line[0]" :y1="line[1]"
          :x2="line[2]" :y2="line[3]" stroke="black" :stroke-width="view.guide.strokeWidth" />
        <text v-for="(letter,index) in view.guide.text" :key="index" :x="letter.x" :y="letter.y"
          :font-size="letter.size" font-style="italic" fill="#010201">{{ letter.text }}</text>
      </g>
    </g>
  </svg>
</template>
