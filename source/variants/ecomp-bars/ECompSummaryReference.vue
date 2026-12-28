<script setup lang="ts">
import { computed } from 'vue'
import { ecompGeometry, type ECompData } from '../../components/ecomp'

const props = defineProps<{ data: ECompData }>()
const g = computed(() => ecompGeometry(props.data))
const plot = computed(() => {
  const [x,y,w,h] = props.data.plot
  const scale = props.data.barScale
  return {
    x,y,w,h,
    left: x+(scale?.endInsets[0]??0), right: x+w-(scale?.endInsets[1]??0),
    axisY:y+h+(scale?.offset??0), tickHalf:(scale?.tickHeight??0)/2,
    scaleColor:scale?.color, scaleStroke:scale?.stroke, meanColor:scale?.meanColor,
  }
})
</script>

<template>
  <svg :viewBox="g.viewBox.join(' ')" role="img" aria-label="E-Comp rating and price summary">
    <defs><filter id="source-edges" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB">
      <feGaussianBlur :stdDeviation="data.softness??0"/>
    </filter></defs>
    <rect :x="g.viewBox[0]" :y="g.viewBox[1]" :width="g.viewBox[2]" :height="g.viewBox[3]" :fill="data.background"/>
    <g :filter="data.softness?'url(#source-edges)':undefined">
      <g v-if="data.linkWidth" :stroke="data.borderColor" :stroke-width="data.linkWidth" :fill="data.borderColor">
        <line :x1="g.priceLink.x" :x2="g.priceLink.x" :y1="g.priceLink.y1" :y2="g.priceLink.y2"/>
        <polygon v-if="g.priceLink.arrow" :points="g.priceLink.arrow"
                 :fill="g.starPresentation?.style.arrow.color" :stroke-width="g.starPresentation?.style.arrow.width"/>
      </g>
      <g v-if="data.layout==='pie'" :stroke="data.borderColor" :stroke-width="data.strokeWidth">
        <template v-for="sector in g.sectors" :key="sector.index">
          <circle v-if="sector.full" :cx="data.center[0]" :cy="data.center[1]" :r="g.radius"
                  :fill="sector.color" :data-ecomp-sector="sector.index"/>
          <path v-else :d="sector.path" :fill="sector.color" :data-ecomp-sector="sector.index"/>
        </template>
      </g>
      <g v-else-if="g.starPresentation" :stroke="data.borderColor" fill="none">
        <line v-for="a in g.starPresentation.axes" :key="a.index" :x1="a.from.x" :y1="a.from.y"
              :x2="a.end.x" :y2="a.end.y" :stroke-width="a.width"/>
        <circle :cx="data.center[0]" :cy="data.center[1]" :r="data.innerRadius"
                :fill="g.overallColor" :stroke="g.starPresentation.style.diskStroke.color"
                :stroke-width="g.starPresentation.style.diskStroke.width" data-ecomp-mean-disk/>
        <line v-for="e in g.starPresentation.edges" :key="e.index" :x1="e.from.x" :y1="e.from.y"
              :x2="e.to.x" :y2="e.to.y" :stroke-width="e.width" :data-ecomp-star-edge="e.index"/>
        <text v-for="a in g.starPresentation.axes" :key="a.index" :x="a.label.x" :y="a.label.y"
              :font-size="g.starPresentation.style.labels.size" :font-family="g.starPresentation.style.labels.font"
              font-style="italic" text-anchor="middle" :fill="data.borderColor" stroke="none" :data-ecomp-label="a.index"
              >{{ a.index+1 }}</text>
      </g>
      <g v-else>
        <rect :x="plot.x" :y="plot.y" :width="plot.w" :height="plot.h" :fill="data.plotBackground"/>
        <rect v-for="bar in g.bars" :key="bar.index" :x="bar.x" :y="bar.y" :width="bar.width" :height="bar.height"
              :fill="bar.color" :stroke="data.background" :stroke-width="data.strokeWidth" :data-ecomp-bar="bar.index"/>
        <line :x1="plot.left" :x2="plot.right" :y1="plot.axisY" :y2="plot.axisY"
              :stroke="plot.scaleColor" :stroke-width="plot.scaleStroke"/>
        <line v-for="x in [plot.left,plot.right]" :key="x" :x1="x" :x2="x"
              :y1="plot.axisY-plot.tickHalf" :y2="plot.axisY+plot.tickHalf"
              :stroke="plot.scaleColor" :stroke-width="plot.scaleStroke"/>
        <line v-if="g.marker" :x1="g.marker.x" :x2="g.marker.x" :y1="g.marker.y-g.marker.height/2"
              :y2="g.marker.y+g.marker.height/2" :stroke="plot.meanColor" :stroke-width="data.markerWidth"
              data-ecomp-mean-marker/>
      </g>
      <circle v-if="data.layout==='pie'" :cx="data.center[0]" :cy="data.center[1]" :r="data.innerRadius"
              :fill="g.overallColor" :stroke="data.borderColor" :stroke-width="data.strokeWidth" data-ecomp-mean-disk/>
      <rect v-for="(p,i) in g.price" :key="i" :x="p.x" :y="p.y" :width="p.width" :height="p.height" :fill="p.color"
            :stroke="g.starPresentation?'none':g.priceStrokeColor" :stroke-width="data.priceStrokeWidth" :data-ecomp-price="i"/>
      <g v-if="g.starPresentation">
        <rect :x="data.price[0]" :y="data.price[1]" :width="data.price[2]*4" :height="data.price[3]"
              fill="none" :stroke="g.priceStrokeColor" :stroke-width="data.priceStrokeWidth"/>
        <line v-for="(width,i) in g.starPresentation.style.priceDividers.widths" :key="i" :x1="g.price[i+1]!.x"
              :x2="g.price[i+1]!.x" :y1="data.price[1]" :y2="data.price[1]+data.price[3]"
              :stroke="g.starPresentation.style.priceDividers.color" :stroke-width="width"/>
      </g>
    </g>
  </svg>
</template>
