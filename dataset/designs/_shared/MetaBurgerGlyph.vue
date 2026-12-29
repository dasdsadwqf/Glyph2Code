<script setup lang="ts">
import { computed, useId } from 'vue';
import { domePath, layoutBurger, lowerBunPath, nutrientColor, pastelBaseOpacity, wavePath, type BurgerData, type BurgerPart } from './meta-burger';

const props = defineProps<{ values: BurgerData; counts: readonly number[]; sugar: number }>();
const parts = computed(() => layoutBurger(props.values,props.counts,props.sugar));
const overlays = computed(() => parts.value.filter(part => part.role==='cheese'));
const stack = computed(() => props.values.partOrder==='input' ? parts.value : parts.value.filter(part => part.role!=='cheese'));
const radius = computed(() => Math.max(58,...parts.value.map(p => Math.abs(p.cx)+p.width*.5+4)));
const extent = computed(() => Math.max(82,...parts.value.map(p => p.y+p.height+5)));
const maskId = `burger-top-${useId()}`;
const ironOpacity = computed(() => pastelBaseOpacity(props.values.figure5IronDailyValue));
const ironRole = computed(() => props.values.figure5IronRole ?? 'base');

function overlayPoints(part: BurgerPart) {
  const { cx,y,width,height } = part;
  if (part.shape === 'triangle') return `${cx-width/2},${y} ${cx+width/2},${y} ${cx},${y+height}`;
  return `${cx},${y} ${cx+width/2},${y+height*.17} ${cx},${y+height} ${cx-width/2},${y+height*.17}`;
}
</script>

<template>
  <svg :viewBox="`${-radius} -4 ${radius*2} ${extent+4}`" role="img" aria-label="MetaGlyph burger">
    <g v-for="(part,i) in stack" :key="i" :data-ingredient="part.role"
      :opacity="part.role===ironRole ? ironOpacity : undefined">
      <polygon v-if="part.shape==='kite' || part.shape==='triangle'" :points="overlayPoints(part)" :fill="part.color" />
      <template v-else-if="part.shape==='dome' && values.nutrients">
        <defs><clipPath :id="maskId"><path :d="domePath(part)" /></clipPath></defs>
        <g :clip-path="`url(#${maskId})`">
          <rect v-for="(value,k) in values.nutrients" :key="k"
            :x="part.cx - (k%2 === 0 ? part.width/2 : 0)"
            :y="part.y + Math.floor(k/2)*part.height/2"
            :width="part.width/2+.04" :height="part.height/2+.04" :fill="nutrientColor(value)" />
        </g>
      </template>
      <path v-else-if="part.shape==='dome'" :d="domePath(part)" :fill="part.color" />
      <path v-else-if="part.shape==='wave'" :d="wavePath(part)" :fill="part.color" />
      <path v-else-if="part.shape==='lower'" :d="lowerBunPath(part)" :fill="part.color" />
      <rect v-else :x="part.cx-part.width/2" :y="part.y" :width="part.width" :height="part.height"
        :rx="part.shape==='pill' ? part.height/2 : part.shape==='round' ? part.height*.28 : 0"
        :fill="part.color" />
    </g>
    <polygon v-for="(part,i) in values.partOrder==='input' ? [] : overlays" :key="i" data-ingredient="cheese" :fill="part.color"
      :points="overlayPoints(part)" />
  </svg>
</template>
