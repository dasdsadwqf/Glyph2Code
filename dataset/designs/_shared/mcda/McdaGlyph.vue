<script setup lang="ts">
import { computed } from 'vue';
import { arcPoint, barWidth, markedCells, signalArc, trendPoints, type McdaData } from '../mcda';

const props = defineProps<{ data: McdaData }>();
const dotAngles = computed(() => props.data.mode === 'attention-arc'
  ? Array.from({ length: Math.floor(barWidth(360,props.data.dotArc/360) / 13.34) + 1 }, (_, i) => i * 13.34) : []);
const squareCenters = [[0, -19.6], [19.6, 0], [0, 19.6], [-19.6, 0]];
const arrowCenters = [[-19.6, -19.6], [19.6, -19.6], [-19.6, 19.6], [19.6, 19.6]];
const rowColors = ['#7c2424', '#cb4d4d', '#e6aaaa', '#aac7e6', '#4d89cb', '#244e7c'];
const columnSymbols = ['M0 -2 L2 2 H-2 Z', 'M-2 -2 H2 V2 H-2 Z', 'M0 -2 L2 -.55 L1.28 2 H-1.28 L-2 -.55 Z',
  'M-1 -2 H1 L2 0 L1 2 H-1 L-2 0 Z', 'M0 -2 H2 V0 A2 2 0 1 1 0 -2 Z', 'M0 -2 A2 2 0 1 1 0 2 A2 2 0 1 1 0 -2 Z'];
const attention = computed(() => props.data.mode === 'attention-color' || props.data.mode === 'attention-arc');
</script>

<template>
  <svg :viewBox="attention ? '-26 -26 52 52' : '0 0 41 41'" role="img" aria-label="Multicriteria decision glyph">
    <g v-if="data.mode==='attention-color'">
      <circle r="19.65" :fill="data.solidRing ? '#fff' : '#c3d69b'" stroke="#00b0f0" :stroke-width="data.solidRing ? 2.08 : .7" />
      <circle v-if="!data.solidRing" r="20.35" fill="none" stroke="#00b0f0" stroke-width=".72" />
      <path v-for="([x,y],i) in arrowCenters" :key="i" :data-direction="i"
        d="M-3.9 -1.95H0V-3.95L3.9 0L0 3.95V1.95H-3.9Z" fill="#bfbfbf"
        :transform="'translate('+x+' '+y+') rotate('+data.directions[i]+')'" />
      <rect v-for="([x,y],i) in squareCenters" :key="i" :data-square="i" :x="x-3.94" :y="y-3.94"
        width="7.88" height="7.88" :fill="data.colors[i]" stroke="white" stroke-width=".66" />
      <g v-for="(value,i) in data.values" :key="i" :transform="'translate(-7.85 '+(-10.78+i*5.875)+')'">
        <rect width="15.7" height="3.94" fill="#e6e0ec" stroke="white" stroke-width=".66" />
        <rect :data-value="i" :width="barWidth(15.7,value)" height="3.94" fill="#7030a0" stroke="white" stroke-width=".66" />
      </g>
    </g>
    <g v-else-if="data.mode==='attention-arc'" transform="translate(-2 2)">
      <circle r="19.65" data-field :fill="data.field" />
      <path data-arc :d="signalArc(19.65,data.arc)" fill="none" stroke="#00b0f0" stroke-width="2.08" />
      <circle v-for="angle in dotAngles" :key="angle" data-dot :cx="arcPoint(angle,23.55)[0]"
        :cy="arcPoint(angle,23.55)[1]" r="1.37" fill="#bfbfbf" />
      <path d="M-11.76 -2V2M0 -2V2M11.76 -2V2" stroke="#7f7f7f" stroke-width=".33" />
      <g v-for="(value,i) in data.values" :key="i">
        <rect x="-11.76" :y="i===0 ? -11.8 : 1.97" width="23.52" height="9.81" fill="white" />
        <rect :data-value="i" x="-11.76" :y="i===0 ? -1.97-barWidth(9.81,value) : 1.97"
          width="23.52" :height="barWidth(9.81,value)" fill="black" />
      </g>
      <path data-marker d="M-1.57 1.58 0 -1.58 1.57 1.58Z" fill="#f2f2f2"
        :transform="'translate('+(21*data.marker-10.5)+' 0)'" />
    </g>
    <g v-else-if="data.mode==='bars' || data.mode==='grouped-bars' || data.mode==='mixed'">
      <g v-for="(value,i) in data.values" :key="i" :transform="'translate(1 '+((data.mode==='mixed' ? 12 : 2)+i*3.86)+')'">
        <rect width="38.63" height="1.95" :fill="data.mode==='grouped-bars' ? (i<5 ? '#f2dcdb' : '#dce6f2') : '#d9d9d9'" />
        <rect :data-value="i" :width="barWidth(38.63,value)" height="1.95"
          :fill="data.mode==='grouped-bars' ? (i<5 ? '#f00' : '#4f81bd') : '#7030a0'" />
      </g>
      <template v-if="data.mode==='mixed'">
        <g transform="translate(1 2)">
          <rect width="38.63" height="7.73" fill="#c3d69b" stroke="#9bbb59" stroke-width=".33" />
          <polyline data-trend :points="trendPoints(data.trend,38.63,7.73)" fill="none" stroke="#953735" stroke-width=".33" />
        </g>
        <circle cx="4.86" cy="35.15" r="3.86" fill="#f2f2f2" />
        <circle cx="4.86" cy="35.15" :r="3.86*data.circle[0]" data-circle="0" fill="#4bacc6" />
        <rect v-for="(value,i) in data.filled" :key="i" :data-filled="i" :x="10.68+i*3.86" y="33.22"
          width="1.93" height="3.86" :fill="value ? '#bfbfbf' : '#fff'" :stroke="value ? '#7f7f7f' : '#f2f2f2'" stroke-width=".33" />
        <path d="M26.13 31.29 29.98 35.15 26.13 39.01Z" fill="#bfbfbf" stroke="#7f7f7f" stroke-width=".33" />
        <circle cx="35.76" cy="35.15" :r="3.86*data.circle[1]" data-circle="1" fill="#f79646" />
      </template>
    </g>
    <g v-else-if="data.mode==='spokes'" transform="translate(20.5 20.5)">
      <circle v-for="r in [19.3,12.88,6.44]" :key="r" :r="r" fill="none" stroke="#bfbfbf" stroke-width=".33" />
      <line v-for="(value,i) in data.values" :key="i" :data-value="i"
        :x2="arcPoint(i*40,barWidth(19.3,value))[0]" :y2="arcPoint(i*40,barWidth(19.3,value))[1]"
        stroke="#4f81bd" stroke-width="1.36" stroke-linecap="round" />
    </g>
    <g v-else-if="data.mode==='matrix'">
      <rect x=".25" y=".25" width="40.5" height="40.5" fill="#f2f2f2" stroke="#f2f2f2" />
      <rect x="6.04" y="6.04" width="34.67" height="34.67" fill="white" stroke="#f2f2f2" />
      <circle v-for="(color,i) in rowColors" :key="i" cx="3.11" :cy="8.89+i*5.79" r="1.94" :fill="color" />
      <path v-for="(path,i) in columnSymbols" :key="i" :d="path" :transform="'translate('+(8.89+i*5.79)+' 3.11)'"
        stroke="#595959" stroke-width=".53" fill="white" />
      <g v-for="([x,y]) in markedCells(data.cells)" :key="y*6+x" :data-cell="y*6+x" :transform="'translate('+(8.89+x*5.79)+' '+(8.89+y*5.79)+')'">
        <rect x="-1.94" y="-1.94" width="3.88" height="3.88" fill="#d9d9d9" />
        <path d="M-1.29 -1.29 1.29 1.29M1.29 -1.29 -1.29 1.29" stroke="#008000" stroke-width=".69" />
      </g>
    </g>
  </svg>
</template>
