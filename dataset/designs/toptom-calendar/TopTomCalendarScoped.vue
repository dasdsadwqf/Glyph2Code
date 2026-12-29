<script setup lang="ts">
import { computed } from 'vue'

defineOptions({ name: 'TopTomCalendarScoped' })
type Point = [number,number]
type Medium = 'twitter'|'reddit'|'gdelt'
type Glyph = { outline: string; advance: number }
const props = defineProps<{
  data: {
    frame: Point; origin: Point; center: Point; radius: number; width: Point;
    colors: Record<Medium,string>;
    guideCircles: {center:Point; radii:Point; width:number}[];
    guideSegments: {a:Point; b:Point; width:number}[];
    font: Record<string,Glyph>;
    baseline: number; suffixBaseline: number; startDate: number; initialWidth: number;
    fontSize: number; suffixSize: number; unitsPerEm: number;
    day: number; twitter:number[]; reddit:number[]; gdelt:number[]; gdeltHalfBand:number[];
  }
}>()
const media:Medium[]=['twitter','reddit','gdelt']
const data=computed(()=>props.data)
const contour = (samples:number[], inner=false) => {
  const d=data.value, n=samples.length
  const pointCount = 1920
  return Array.from({length:pointCount},(_,j) => {
    const k=inner?(pointCount-j)%pointCount:j
    const angle=2*Math.PI*k/pointCount-Math.PI/2
    const q=k*n/pointCount, i=Math.floor(q), t=q-i
    const a=samples[(i+n-1)%n], b=samples[i%n], c=samples[(i+1)%n], e=samples[(i+2)%n]
    const r=d.radius+b+.5*t*(c-a+t*(2*a-5*b+4*c-e+t*(3*b-3*c+e-a)))
    const [cx,cy]=d.center
    return (j?'L':'M')+(cx+r*Math.cos(angle)).toFixed(4)+' '+(cy+r*Math.sin(angle)).toFixed(4)
  }).join('')+'Z'
}
const series=computed(()=>{
  const d=data.value
  return media.map((medium,i)=>{
    const centers=d[medium]
    if (medium==='gdelt') {
      const upper=centers.map((v,j)=>v+d.gdeltHalfBand[j])
      const lower=centers.map((v,j)=>v-d.gdeltHalfBand[j])
      return {medium,path:contour(upper)+contour(lower,true),fill:d.colors[medium],stroke:'none',width:0}
    }
    return {medium,path:contour(centers),fill:'none',stroke:d.colors[medium],width:d.width[i]}
  })
})
const date=computed(()=>{
  const d=data.value, n=d.day
  const suffix=(n>=11&&n<=13)?'th':(['th','st','nd','rd'][n%10]??'th')
  const specs=[...String(n)+suffix].map(char=>{
    const primary=/\d/.test(char)
    return {char,font:d.font[char],scale:(primary?d.fontSize:d.suffixSize)/d.unitsPerEm,
      y:primary?d.baseline:d.suffixBaseline}
  })
  const combinedWidth=specs.reduce((sum,s)=>sum+s.font.advance*s.scale,0)
  let x=d.startDate+(d.initialWidth-combinedWidth)/2
  return specs.map(s=>{
    const glyph={...s,x}
    x+=s.font.advance*s.scale
    return glyph
  })
})
</script>

<template>
  <svg :viewBox="[...data.origin,...data.frame].join(' ')" role="img" aria-label="TopTom calendar anomaly">
    <rect :x="data.origin[0]" :y="data.origin[1]" :width="data.frame[0]" :height="data.frame[1]" fill="white" />
    <line :x1="data.guideSegments[0].a[0]" :y1="data.guideSegments[0].a[1]"
      :x2="data.guideSegments[0].b[0]" :y2="data.guideSegments[0].b[1]"
      :stroke-width="data.guideSegments[0].width" stroke="black" stroke-opacity=".10" />
    <path v-for="trace in series.slice(0,2)" :key="trace.medium" :d="trace.path" :fill="trace.fill"
      :stroke="trace.stroke" :stroke-width="trace.width" stroke-linejoin="round"
      fill-rule="evenodd" :data-medium="trace.medium" />
    <g fill="none" stroke="#000" stroke-opacity=".10" data-role="guides">
      <ellipse v-for="circle in data.guideCircles" :key="circle.radii[0]"
        :cx="circle.center[0]" :cy="circle.center[1]" :rx="circle.radii[0]" :ry="circle.radii[1]"
        :stroke-width="circle.width" />
      <line v-for="(seg,i) in data.guideSegments.slice(1)" :key="i"
          :x1="seg.a[0]" :y1="seg.a[1]" :x2="seg.b[0]" :y2="seg.b[1]" :stroke-width="seg.width" />
    </g>
    <path :d="series[2].path" :fill="series[2].fill" fill-rule="evenodd" data-medium="gdelt" />
    <g fill="black" data-role="date">
      <path v-for="(g,i) in date" :key="i" :d="g.font.outline"
        :transform="'translate('+g.x+','+g.y+') scale('+g.scale+',-'+g.scale+')'" :data-char="g.char" />
    </g>
  </svg>
</template>
