<script setup lang="ts">
import { computed, ref, watchPostEffect, useId } from 'vue';
import { crossingDirections, crossingFaces, crossingPaint, homeBinghamViewport, homeCurvePoint, homeMesh, homePaint, type HomeTensor } from './home-tensor';
import { polynomialPixels } from './home-polynomial';
const props = defineProps<{ data:HomeTensor; fitViewport?: boolean }>();
const id = `home-${useId()}`;
const curve = computed(()=>{
  const d=props.data;
  if (d.kind!=='curve') return null;
  const vertex=(i:number,n:number) => homeCurvePoint(d.family,d.value,d.representation,i*2*Math.PI/n).map(v=>v*d.scale);
  const path='M'+Array.from({length:384},(_,i)=>vertex(i,384).join(',')).join(' L')+'Z';
  const spokes=d.spokes ? Array.from({length:24},(_,i)=>vertex(i,24)) : [];
  return { path,spokes };
});
const mesh = computed(()=>props.data.kind==='bingham' ? homeMesh(props.data) : []);
const viewBox = computed(() => {
  const { data } = props;
  return props.fitViewport && data.kind === 'bingham'
    ? homeBinghamViewport(mesh.value, data.center, data.frame).join(' ')
    : `0 0 ${data.frame.join(' ')}`;
});
const canvas=ref<HTMLCanvasElement>();
const polynomial = computed(()=>props.data.kind==='polynomial' ? polynomialPixels(props.data) : null);
watchPostEffect(()=>{
  const image=polynomial.value,context=canvas.value?.getContext('2d');
  if(!image||!context)return;
  const buffer=context.createImageData(image.width,image.height);
  buffer.data.set(image.pixels);context.putImageData(buffer,0,0);
});
const crossing = computed(()=>props.data.kind==='crossing' ? crossingFaces(props.data) : []);
const guides = computed(()=>props.data.kind==='crossing' ? crossingDirections(props.data) : []);
</script>

<template>
  <canvas v-if="polynomial" ref="canvas" :width="polynomial.width" :height="polynomial.height" role="img" aria-label="HOME higher-order tensor glyph" class="home-polynomial" />
  <svg v-else :viewBox="viewBox" role="img" aria-label="HOME higher-order tensor glyph">
    <defs>
      <filter :id="id" x="-.15" y="-.22" width="1.30" height="1.44" color-interpolation-filters="sRGB">
        <feGaussianBlur stdDeviation=".42" />
      </filter>
    </defs>
    <g :transform="`translate(${data.center.join(' ')})`">
      <template v-if="curve">
        <line v-for="([x,y],i) in curve.spokes" :key="i" :x2="x" :y2="y" stroke="#151515" stroke-width=".85" />
        <path :d="curve.path" fill="none" stroke="#0800f0" :stroke-width="data.frame[0]*.009+.72" data-home-curve />
      </template>
      <template v-else>
        <g v-if="data.kind==='crossing'">
          <g v-for="([x,y],i) in guides" :key="i" data-home-guide>
            <line :x1="-x*data.guide" :y1="-y*data.guide" :x2="x*data.guide" :y2="y*data.guide" stroke="#797a79" stroke-width="2.4" />
            <path v-for="s in [-1,1]" :key="s" :d="`M${x*data.guide*s*.74} ${y*data.guide*s*.74} L${x*data.guide*s*.98} ${y*data.guide*s*.98}`"
              :stroke="i===0 ? '#d58b34' : '#56c039'" stroke-width="5.5" />
          </g>
        </g>
        <g v-if="data.kind==='crossing'" data-home-mesh>
          <polygon v-for="(face,i) in crossing" :key="i" :points="face.points"
            :fill="crossingPaint(face.weight,data.representation)"
            :stroke="crossingPaint(face.weight,data.representation)" stroke-width=".48" />
        </g>
        <g v-else :filter="`url(#${id})`" data-home-mesh>
          <polygon v-for="(face,i) in mesh" :key="i" :points="face.points"
            :fill="homePaint(face.shade)"
            :stroke="homePaint(face.shade)" stroke-width=".38" />
        </g>
      </template>
    </g>
  </svg>
</template>
<style scoped>.home-polynomial{display:block;width:100%;max-height:100%;object-fit:contain}</style>
