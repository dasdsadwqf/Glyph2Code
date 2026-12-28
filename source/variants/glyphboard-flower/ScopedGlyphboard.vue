<script setup lang="ts">
import { computed } from 'vue'
import { glyphboardGeometry, type GlyphboardData } from '../../components/glyphboard'

type Values = [number | null, number | null, number | null, number | null, number | null]
type Palette = 'red' | 'violet'
type Appearance = {
  figure: Pick<GlyphboardData, 'mode' | 'frame' | 'center' | 'radius' | 'startAngle' | 'background' |
    'areaColor' | 'axisColor' | 'ringColor' | 'axisWidth' | 'ringWidth' | 'petalWidth' |
    'starWidth' | 'starOpacity' | 'showArea' | 'showRing' | 'softness'>;
  featureKeys: string[];
  palettes: Record<Palette, string[]>;
}
const props = defineProps<{ record: { values: Values; palette: Palette }; options: Appearance }>()
const style = computed(() => props.options.figure)
const geometry = computed(() => glyphboardGeometry({
  ...style.value,
  inputKind: 'display-proxy', values: props.record.values, featureKeys: props.options.featureKeys,
  colors: props.options.palettes[props.record.palette],
  emptyDotRadius: 0, recordId: 'five-axis-record', record: null, options: null,
  labelText: [], labelPositions: [], fontFamily: 'sans-serif', fontSize: 0, labelColor: '#ffffff',
  groups: [], groupRadius: 0, groupWidth: 0, groupColor: '#ffffff', groupPadding: 0, groupGap: 0, endpointRadius: 0,
}))
</script>

<template>
  <svg :viewBox="`0 0 ${style.frame.join(' ')}`" role="img" aria-label="Glyphboard five-axis data glyph">
    <rect :width="style.frame[0]" :height="style.frame[1]" :fill="style.background" />
    <defs>
      <filter id="glyphboard-source-softness" x="-50%" y="-50%" width="200%" height="200%"
        color-interpolation-filters="sRGB">
        <feGaussianBlur :stdDeviation="style.softness" />
      </filter>
    </defs>
    <g filter="url(#glyphboard-source-softness)">
      <g v-if="style.mode === 'flower'">
        <path v-for="s in geometry.backgroundSectors" :key="s.index" :d="s.path"
          :fill="style.areaColor" :data-gb-sector="s.index" />
        <circle :cx="style.center[0]" :cy="style.center[1]" :r="style.radius" fill="none"
          :stroke="style.ringColor" :stroke-width="style.ringWidth" data-gb-ring="" />
      </g>
      <line v-for="a in geometry.axes" :key="a.index" :data-gb-axis="a.index"
        :x1="style.center[0]" :y1="style.center[1]" :x2="a.end.x" :y2="a.end.y"
        :stroke="style.axisColor" :stroke-width="style.axisWidth" />
      <template v-if="style.mode === 'flower'">
        <path v-for="a in geometry.petals" :key="a.index" :data-gb-petal="a.index"
          :d="geometry.unitPetalPath" :transform="a.transform" :fill="a.color"
          :stroke="a.color" :stroke-width="style.petalWidth / a.extent" />
      </template>
      <template v-else>
        <polygon :points="geometry.starPoints" :fill="geometry.colors[0]"
          :fill-opacity="style.starOpacity" data-gb-fill="" />
        <path :d="geometry.contourPath" data-gb-edge=""
          fill="none" :stroke="geometry.colors[0]" :stroke-width="style.starWidth" />
      </template>
    </g>
  </svg>
</template>
