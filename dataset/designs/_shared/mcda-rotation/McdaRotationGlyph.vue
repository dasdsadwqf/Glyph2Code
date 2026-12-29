<script setup lang="ts">
import { computed } from 'vue';
import { bandPath, jointArc, markerTransform, normalColors, projectedArc, projectedBand, projectedMarker,
  projectionPlanes, radialIndicator, rotationColors, type McdaRotationData } from '../mcdaRotation';

const props=defineProps<{ data: McdaRotationData }>();
const six= computed(() => props.data.layout==='six-arcs');
const lines= computed(() => props.data.layout.endsWith('lines'));
const view= computed(() => ({'six-lines':'39.3 -29.8 674.4 756.1','three-lines':'10.1 118.1 902.5 566.4',
  'three-arcs':'-37.5 -51.2 967.9 797.6','six-arcs':props.data.annotation==='labels' ? '-6.4 -12.2 896.8 779.6' : '-3.6 -6.1 887 726',
  'projected-arcs':'-16.1 -31.8 796 806.9','pie-arcs':'-28.8 -50.7 774 815.3'})[props.data.layout]);
const center= computed<[number,number]>(() => six.value ? [468,457] : [493,448]);
const rulers=computed(() => six.value ? [444,375,329,261,215,147] : [439,439,328,328,216,207]);
const lineRows= computed(() => props.data.layout==='six-lines' ? [54,140,311,396,567,653] : [230,237,409,416,589,595]);
const lineZero= computed(() => props.data.layout==='six-lines' ? 587 : 336);
const lineSize= computed(() => props.data.layout==='six-lines' ? 1 : 1.35);
const lineColor= ['#376ba4','#376ba4','#329532','#329532','#957e32','#957e32'];
const lineBand= ['#a0ccfe','#a0ccfe','#a0fea0','#a0fea0','#fee8a0','#fee8a0'];
const lineX = (value:number) => lineZero.value + value * (props.data.layout==='six-lines' ? 600 : 540);
const triangular = 'M0 0L-34 -43H34Z';
const arcColors= computed(() => six.value ? rotationColors : lineColor);
const arcsBackground = ['#ecf5ff','#ecffec','#fffaec'];
const labels: [string,number,number][]=[['F',828,307],['E',30,557],['Ab',505,177],['Ad',242,700],['Ir',503,292],['Er',503,623]];
const projectionOrder = [4,5,2,3,0,1];
const projectionMarkerAngles = [90,90,-150,150,0,0];
const pieCenter: [number,number] = [356,352];
const pieRays = ['#419afe','#419afe','#41fe41','#41fe41','#fed141','#fed141'];
const jointGrid=computed(() => {
  if (props.data.annotation==='legend') return { x:527,y:410,dx:58,dy:41,rx:10,ry:10 };
  return ({'six-lines':{x:93,y:392,dx:53,dy:53,rx:14.4,ry:14.4},
    'three-lines':{x:752,y:434,dx:82,dy:67,rx:22.4,ry:18.25},
    'three-arcs':{x:494,y:383,dx:73,dy:67,rx:20,ry:18.2},
    'six-arcs':{x:503,y:395,dx:56,dy:54.5,rx:15.4,ry:15},
    'projected-arcs':{x:437.4,y:389.2,dx:56.4,dy:54.2,rx:15.3,ry:14.8},
    'pie-arcs':{x:334.7,y:313.2,dx:45.8,dy:45.7,rx:12.4,ry:12.4}})[props.data.layout];
});
</script>

<template>
  <svg :viewBox="view" role="img" aria-label="Joint rotation glyph">
    <g v-if="lines">
      <line v-if="data.layout==='six-lines'" :x1="lineX(data.readings[0].range[1])" :x2="lineZero"
        y1="54" y2="54" stroke="#b3b3b3" stroke-width="5" />
      <line v-else :x1="lineX(data.readings[1].range[1])" :x2="lineX(data.readings[0].range[0])"
        y1="233" y2="233" stroke="#376ba4" stroke-width="5" />
      <template v-for="(entry,i) in data.readings" :key="i">
        <line :data-range="i" :x1="lineX(entry.range[0])" :x2="lineX(entry.range[1])"
          :y1="lineRows[i]" :y2="lineRows[i]" :stroke="lineColor[i]" :stroke-width="8*lineSize" />
        <rect :data-normal="i" :x="lineX(Math.min(...entry.normal))" :y="lineRows[i]-21*lineSize"
          :width="Math.abs(lineX(entry.normal[1])-lineX(entry.normal[0]))" :height="42*lineSize" :fill="lineBand[i]" opacity=".76" />
        <line :x1="lineZero" :x2="lineZero" :y1="lineRows[i]-43*lineSize" :y2="lineRows[i]+43*lineSize"
          :stroke="lineColor[i]" :stroke-width="6*lineSize" />
        <path v-if="entry.sample!==null" :data-sample="i" :d="triangular" :fill="i===0 && data.layout==='six-lines' ? '#6ea6e5' :
          i===1 && data.layout==='six-lines' ? '#00728b' : rotationColors[i]"
          :transform="'translate('+lineX(entry.sample)+' '+lineRows[i]+') scale('+lineSize+')'" />
      </template>
    </g>
    <g v-else-if="data.layout==='projected-arcs'">
      <path d="M378 181V246" stroke="#957e32" stroke-width="13" />
      <path d="M378 605V669" stroke="#376ba4" stroke-width="13" />
      <path d="M378 669V723" stroke="#329532" stroke-width="13" />
      <template v-for="i in projectionOrder" :key="i">
        <path :data-range="i" :d="projectedArc(projectionPlanes[Math.floor(i/2)],data.readings[i].range)" fill="none"
          :stroke="lineColor[i]" :stroke-width="i%2 ? 14 : 16" />
        <path :data-normal="i" :d="projectedBand(projectionPlanes[Math.floor(i/2)],data.readings[i].normal)"
          :fill="lineBand[i]" opacity=".84" />
        <path v-if="data.readings[i].sample!==null" :data-sample="i" d="M0 0L-37 -76H37Z"
          :transform="projectedMarker(projectionPlanes[Math.floor(i/2)],data.readings[i].sample!,projectionMarkerAngles[i])"
          :fill="rotationColors[i]" />
      </template>
    </g>
    <g v-else-if="data.layout==='pie-arcs'">
      <template v-for="r in [245,294,343]" :key="r">
        <circle :cx="pieCenter[0]" :cy="pieCenter[1]" :r="r" fill="none" stroke="#101010" :stroke-width="r===245?2:5" />
      </template>
      <path v-for="(wedge,i) in data.pairWedges" :key="i" :data-wedge="i" :d="bandPath(pieCenter,245,48,wedge)" :fill="rotationColors[2*i]" />
      <path v-for="a in [-17.2,119,241]" :key="a" :d="radialIndicator(pieCenter,245,343,a)" stroke="black" stroke-width="4" />
      <template v-for="(entry,i) in data.readings" :key="i">
        <path :data-range="i" :d="jointArc(pieCenter,i%2?257:282,entry.range)" fill="none" :stroke="rotationColors[i]" stroke-width="24" />
        <path :data-normal="i" :d="bandPath(pieCenter,341,296,entry.normal)" :fill="lineBand[i]" />
      </template>
      <template v-for="(entry,i) in data.readings" :key="'ray'+i">
        <path v-if="entry.sample!==null" :data-sample="i" :d="radialIndicator(pieCenter,48,342,entry.sample)"
          :stroke="pieRays[i]" stroke-width="12" />
      </template>
      <circle :cx="pieCenter[0]" :cy="pieCenter[1]" r="95.5" fill="#fff" />
    </g>
    <g v-else>
      <template v-if="six">
        <path v-for="(base,i) in arcsBackground" :key="i" :fill="base"
          :d="bandPath(center,rulers[i*2],[371,257,143][i],i===0 ? [data.readings[1].range[0],data.readings[0].range[1]] :
            i===1 ? [data.readings[3].range[0],data.readings[2].range[1]] : [data.readings[5].range[0],data.readings[4].range[1]])" />
      </template>
      <template v-for="(entry,i) in data.readings" :key="i">
        <path :data-range="i" :d="jointArc(center,rulers[i],entry.range)" fill="none" :stroke="arcColors[i]" :stroke-width="six?8:12" />
        <path :data-normal="i" :d="bandPath(center,rulers[i]+(six?(i%2?1:28):36),rulers[i]-(six?(i%2?28:1):36),entry.normal)"
          :fill="six?normalColors[i]:i<2?'#a0ccfe':i<4?'#a0fea0':'#fed141'" :opacity="six?1:.82" />
        <path v-if="entry.sample!==null" :data-sample="i" :d="six ? 'M0 0L-34 -36H34Z' : triangular" :fill="rotationColors[i]"
          :transform="markerTransform(center,rulers[i],entry.sample,!six || i%2===1)" />
      </template>
      <g v-if="six" stroke-width="9">
        <path d="M14 457H104" stroke="#376ba4" /><path d="M128 457H219" stroke="#329532" />
        <path d="M242 457H333" stroke="#957e32" />
      </g>
      <path v-else d="M14 448H92 M136 448H203 M248 448H315" stroke="#595959" stroke-width="6" />
      <g v-if="data.annotation==='labels'" font-family="Arial, sans-serif" font-size="50">
        <text v-for="([label,x,y]) in labels" :key="label" :x="x" :y="y">{{ label }}</text>
      </g>
    </g>
    <g :transform="'translate('+jointGrid.x+' '+jointGrid.y+')'">
      <g v-if="data.annotation==='legend'">
        <rect x="-34" y="-26" width="126" height="134" rx="10" fill="#957e32" />
        <rect x="0" y="0" width="58" height="82" rx="10" fill="#e2a835" />
        <path d="M29 -99L-10 -37H68Z" fill="#7c88eb" /><path d="M29 181L-10 120H68Z" fill="#376ba4" />
        <path d="M-103 41L-44 0V82Z" fill="#73e235" /><path d="M160 41L102 0V82Z" fill="#329532" />
      </g>
      <path :d="'M0 0H'+jointGrid.dx+'M0 0V'+2*jointGrid.dy+'M'+jointGrid.dx+' 0V'+2*jointGrid.dy"
        :stroke="data.annotation==='legend'?'#fff':'#e4e4e4'" stroke-width="3" />
      <ellipse v-for="i in 6" :key="i" :data-joint-slot="i-1" :cx="((i-1)%2)*jointGrid.dx"
        :cy="Math.floor((i-1)/2)*jointGrid.dy" :rx="jointGrid.rx" :ry="jointGrid.ry"
        :fill="i-1===data.jointSlot?'black':data.annotation==='legend'?'#fff':'#d9d9d9'" />
    </g>
  </svg>
</template>
