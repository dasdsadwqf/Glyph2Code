<script setup lang="ts">
import { computed, useId } from 'vue';
import { splitVectorsGeometry, type SplitVectorsData } from './split-vectors';

const props = defineProps<{ data: SplitVectorsData }>();
const id = `split-vectors-${useId()}`;
const result = computed(() => {
  try { return { geometry: splitVectorsGeometry(props.data), error: '' }; }
  catch (error) { return { geometry: null, error: error instanceof Error ? error.message : String(error) }; }
});
const transform = computed(() => {
  const geometry = result.value.geometry;
  if (!geometry) return '';
  const source = geometry.source;
  return source ? `translate(${source.position.join(' ')}) scale(${source.scale.join(' ')}) translate(${source.base.join(' ')})`
    : `rotate(${geometry.displayAngle})`;
});
const label = computed(() => {
  const g = result.value.geometry;
  if (!g?.terms) return g?.state === 'zero' ? 'SplitVectors · Zero magnitude' : 'SplitVectors · Unknown magnitude';
  const [coefficient, exponent] = g.terms;
  const direction = g.vectorAngle === null ? 'Unknown direction' : `Display direction ${g.vectorAngle.toFixed(2)}°`;
  return `SplitVectors · ${coefficient} × 10^${exponent} · ${direction}`;
});

const outerStops = [
  [0, 110], [.023, 127], [.058, 145], [.105, 159], [.163, 174], [.231, 191],
  [.337, 204], [.671, 204], [.752, 197], [.823, 183], [.901, 162], [.963, 143], [1, 131],
];
const baseStops = [
  [0, 95], [.026, 113], [.054, 126], [.092, 137], [.148, 151], [.216, 167], [.299, 185],
  [.693, 185], [.759, 174], [.815, 160], [.900, 140], [.937, 129], [.965, 117], [1, 94],
];
const innerStops = [
  [0, 161], [.039, 174], [.109, 196], [.194, 218], [.279, 228], [.322, 229],
  [.691, 229], [.791, 219], [.89, 196], [.975, 168], [1, 161],
];
const innerTipStops = [[0, 151], [.09, 160], [.17, 174], [.23, 178], [.77, 178], [.84, 173],
  [.93, 160], [1, 151]];
const frontArc = (x: number, depth: number, radius: number) =>
  `M${x} ${-radius}A${depth} ${radius} 0 0 0 ${x} ${radius}`;
</script>

<template>
  <svg v-if="result.geometry" role="img" :aria-label="label"
       :viewBox="result.geometry.viewBox.join(' ')" data-split-vectors
       :data-split-vector-state="result.geometry.state" :data-input-kind="data.inputKind"
       :data-vector-direction-known="result.geometry.vectorAngle !== null">
    <title>{{ label }}</title>
    <defs>
      <linearGradient v-for="gradient in [['outer', outerStops], ['base', baseStops], ['inner', innerStops], ['inner-tip', innerTipStops]] as const"
                      :key="gradient[0]" :id="`${id}-${gradient[0]}`" x1="0" x2="0" y1="0" y2="1">
        <stop v-for="[position, value] in gradient[1]" :key="position" :offset="position"
              :stop-color="`rgb(${value} ${value} ${value})`" />
      </linearGradient>
    </defs>
    <g :transform="transform">
      <template v-if="result.geometry.exponentTube && result.geometry.coefficientTube">
        <g data-split-vector-role="exponent" :data-length="result.geometry.exponentTube.length"
           :data-exponent-sign="result.geometry.exponentSign">
          <path v-if="result.geometry.exponentTube.length" :d="result.geometry.exponentTube.body"
                :fill="`url(#${id}-outer)`" />
          <ellipse v-if="result.geometry.exponentTube.length" :rx="result.geometry.exponentTube.baseDepth"
                   :ry="result.geometry.exponentTube.radius" :fill="`url(#${id}-base)`" />
          <ellipse v-else :rx="result.geometry.exponentTube.baseDepth" :ry="result.geometry.exponentTube.radius"
                   fill="none" stroke="#818181" stroke-width="1.4" />
        </g>
        <g data-split-vector-role="coefficient" :data-length="result.geometry.coefficientTube.length">
          <path :d="result.geometry.coefficientTube.body" :fill="`url(#${id}-inner)`" />
          <ellipse :rx="result.geometry.coefficientTube.baseDepth" :ry="result.geometry.coefficientTube.radius"
                   :fill="`url(#${id}-inner)`" />
          <ellipse :cx="result.geometry.coefficientTube.length" :rx="result.geometry.coefficientTube.tipDepth"
                   :ry="result.geometry.coefficientTube.radius" :fill="`url(#${id}-inner-tip)`" />
          <path v-for="tick in result.geometry.coefficientTube.ticks" :key="tick.unit" :d="tick.path"
                fill="none" stroke="#a8a8a8" stroke-opacity=".56" stroke-width="1.5"
                data-split-vector-role="coefficient-tick" />
        </g>
        <line x1="2" y1="0" y2="0"
              :x2="result.geometry.exponentTube.length * .553 + 2"
              stroke="#757575" stroke-opacity=".56" stroke-width="1.65"
              v-if="result.geometry.exponentTube.length" data-split-vector-role="axis-guide" />
        <g v-if="result.geometry.exponentTube.length" data-split-vector-role="exponent-front">
          <path v-for="tick in result.geometry.exponentTube.ticks" :key="tick.unit" :d="tick.path"
                fill="none" stroke="#7f7f7f" stroke-width="1.72" stroke-opacity=".84"
                data-split-vector-role="exponent-tick" />
          <ellipse :cx="result.geometry.exponentTube.length" :rx="result.geometry.exponentTube.tipDepth"
                   :ry="result.geometry.exponentTube.radius" fill="#c0c0c0" />
          <path :d="frontArc(result.geometry.exponentTube.length, result.geometry.exponentTube.tipDepth,
                            result.geometry.exponentTube.radius)"
                fill="none" stroke="#7f7f7f" stroke-width="1.45" />
        </g>
        <text v-if="result.geometry.exponentSign <= 0" :x="result.geometry.exponentTube.length"
              :y="result.geometry.exponentTube.radius * -.62" fill="#333" text-anchor="middle"
              font-family="system-ui,sans-serif" :font-size="result.geometry.exponentTube.radius * .39"
              data-split-vector-role="exponent-sign">{{ result.geometry.exponentSign === 0 ? '0' : '−' }}</text>
      </template>
      <g v-else data-split-vector-role="empty-magnitude">
        <circle r="12" fill="#fff" stroke="#888" stroke-width="1.2" />
        <text text-anchor="middle" dominant-baseline="central" fill="#333"
              font-family="system-ui,sans-serif" font-size="13">{{ result.geometry.state === 'zero' ? '0' : '?' }}</text>
      </g>
    </g>
    <g v-if="result.geometry.source" data-split-vector-role="publication-guides">
      <line v-for="([x1, y1, x2, y2, width], index) in result.geometry.source.guides" :key="index"
            :x1="x1" :y1="y1" :x2="x2" :y2="y2" :stroke-width="width" stroke="#000" />
    </g>
  </svg>
  <p v-else role="status">{{ result.error }}</p>
</template>
