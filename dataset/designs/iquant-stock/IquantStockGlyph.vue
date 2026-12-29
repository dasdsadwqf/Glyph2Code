<script setup lang="ts">
import { computed, useId } from 'vue';
import { stockBar, stockColors, stockRadius, stockSectorClip, type StockGlyph } from './iquant-stock';

const props = defineProps<{ data: StockGlyph; autoExtent?: boolean }>();
const id = useId();
const bar = computed(() => stockBar(props.data));
const rings = computed(() => props.data.rings.map(ring => ({ ...ring,
  radius: Math.max(0, Number.isFinite(ring.bias) ? ring.bias : 0) * props.data.radialScale,
  sectors: ring.sectors.map(sector => {
    const color = sector.colored;
    const other = sector.other;
    const scale = props.data.radialScale;
    const inner = (color?.inner ?? 0) * scale;
    const otherInner = (other?.inner ?? 0) * scale;
    const outer = stockRadius(inner, color?.area ?? 0, scale);
    const grayOuter = stockRadius(otherInner, other?.area ?? 0, scale);
    return { ...sector, inner, outer, otherInner, grayOuter };
  }),
})));
const viewBox = computed(() => {
  const [width, height] = props.data.frame;
  if (!props.autoExtent) return `0 0 ${width} ${height}`;

  const stroke = props.data.radialScale / 126;
  let [left, top, right, bottom] = [0, 0, width, height];
  for (const ring of rings.value) {
    const reach = Math.max(ring.radius + stroke, ...ring.sectors.map(sector =>
      Math.max(sector.outer, sector.grayOuter, ...sector.dividers.flatMap(line =>
        line.map(fraction => Math.abs(fraction * sector.outer) + stroke))),
    ));
    left = Math.min(left, ring.x - reach);
    top = Math.min(top, ring.y - reach);
    right = Math.max(right, ring.x + reach);
    bottom = Math.max(bottom, ring.y + reach);
  }
  return [left, top, right - left, bottom - top].join(' ');
});
</script>

<template>
  <svg role="img" aria-label="iQUANT stock glyph" :viewBox="viewBox">
    <g v-for="(ring, i) in rings" :key="i" :transform="`translate(${ring.x} ${ring.y})`">
      <g v-for="sector in ring.sectors" :key="sector.type">
        <clipPath :id="`${id}-stock-${i}-${sector.type}`">
          <polygon :points="stockSectorClip(sector.type, Math.max(sector.outer, sector.grayOuter), data.radialScale / 43)" />
        </clipPath>
        <g :clip-path="`url(#${id}-stock-${i}-${sector.type})`">
          <circle v-if="sector.grayOuter > sector.otherInner" :r="(sector.grayOuter+sector.otherInner)/2"
            fill="none" stroke="#858585" :stroke-width="sector.grayOuter-sector.otherInner" />
          <circle v-if="sector.outer > sector.inner" :r="(sector.outer+sector.inner)/2"
            fill="none" :stroke="stockColors[sector.type]" :stroke-width="sector.outer-sector.inner"
            :data-stock-sector="`${i}-${sector.type}`" />
          <line v-for="(divider, index) in sector.dividers" :key="index" :x1="divider[0]*sector.outer" :y1="divider[1]*sector.outer"
            :x2="divider[2]*sector.outer" :y2="divider[3]*sector.outer" stroke="white" :stroke-width="data.radialScale / 63" />
        </g>
      </g>
      <circle :r="ring.radius" :stroke-width="data.radialScale / 63" stroke="#171717" fill="white" :data-stock-core="i" />
    </g>
    <rect v-bind="bar" data-stock-bar />
  </svg>
</template>
