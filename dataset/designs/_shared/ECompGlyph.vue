<script setup lang="ts">
import { computed, ref, watchPostEffect } from 'vue';
import { ecompGeometry, type ECompData } from './ecomp-bars/ecomp';
import { ecompNativeLabelAlpha, type NativeLabelProfile } from './ecomp-bars/ecomp-native-labels';

const props = defineProps<{ data: ECompData & { nativeLabelProfile?: NativeLabelProfile };
                           contourAboveMean?: boolean }>();
const artwork = ref<SVGSVGElement>();
const canvas = ref<HTMLCanvasElement>();
const sampled = ref(false);
const result = computed(() => {
  try {
    return { g: ecompGeometry(props.data), error: '' };
  } catch (error) {
    return { g: null, error: error instanceof Error ? error.message : String(error) };
  }
});
const foregroundContour = computed(() => props.contourAboveMean && !!result.value.g?.starPresentation);
const meanDisk = computed(() => {
  const { center, innerRadius, borderColor, strokeWidth } = props.data;
  const geometry = result.value.g;
  const stroke = geometry?.starPresentation?.style.diskStroke;
  const fraction = props.data.options?.lowCountMeanDiskFraction;
  const availableRadius = geometry?.radius ?? 0;
  const compact = props.data.layout === 'pie' && props.data.inputKind === 'record'
    && availableRadius > 0 && typeof fraction === 'number' && fraction > 0 && fraction <= .5
    && availableRadius * fraction < innerRadius;
  const radius = compact ? availableRadius * fraction : innerRadius;
  const width = compact ? Math.min(strokeWidth, radius * .35) : stroke?.width ?? strokeWidth;
  return { cx: center[0], cy: center[1], r: radius, fill: geometry?.overallColor,
           stroke: stroke?.color ?? borderColor, 'stroke-width': width };
});

watchPostEffect(cleanup => {
  const source = artwork.value, target = canvas.value, geometry = result.value.g;
  sampled.value = false;
  if (!source || !target || !(geometry?.sourceSelection || (props.data.inputKind==='display-proxy' && (props.data.barScale || geometry?.starPresentation))) || !geometry) return;
  const [, , width, height] = geometry.viewBox;
  if (!Number.isInteger(width) || !Number.isInteger(height) || width > 512 || height > 512) return;
  const scale = 3;
  const copy = source.cloneNode(true) as SVGSVGElement;
  copy.removeAttribute('style');
  const profile = props.data.nativeLabelProfile;
  const presentation = geometry.starPresentation;
  let labelInk: Uint8ClampedArray | undefined;
  if (props.data.inputKind === 'display-proxy' && presentation && profile
      && Array.isArray(profile.frame) && profile.frame[0] === width && profile.frame[1] === height
      && profile.font === presentation.style.labels.font && profile.sourceFontSize === presentation.style.labels.size
      && Array.isArray(profile.sourceLabelAnchors) && profile.sourceLabelAnchors.length === presentation.axes.length
      && presentation.axes.every((axis, i) => (
        Array.isArray(profile.sourceLabelAnchors[i])
        && Math.abs(axis.label.x - profile.sourceLabelAnchors[i]![0]) < 1e-6
        && Math.abs(axis.label.y - profile.sourceLabelAnchors[i]![1]) < 1e-6
      ))) {
    try {
      labelInk = ecompNativeLabelAlpha(profile).alpha;
    } catch {
      labelInk = undefined;
    }
  }
  if (labelInk)
    copy.querySelectorAll('[data-ecomp-label]').forEach(label => label.remove());
  copy.setAttribute('width', String(width * scale));
  copy.setAttribute('height', String(height * scale));
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], {type: 'image/svg+xml'}));
  const image = new Image();
  let active = true;
  cleanup(() => {active = false;});
  image.src = url;
  void image.decode().then(() => {
    if (!active) return;
    const high = document.createElement('canvas');
    high.width = width * scale;
    high.height = height * scale;
    const context = high.getContext('2d'), output = target.getContext('2d');
    if (!context || !output) return;
    context.drawImage(image, 0, 0);
    const rgba = context.getImageData(0, 0, high.width, high.height).data;
    const pixels = output.createImageData(width, height);
    for (let y = 0; y < height; y++) {
      for (let x = 0; x < width; x++) {
        for (let channel = 0; channel < 4; channel++) {
          let sum = 0;
          for (let dy = 0; dy < scale; dy++) {
            for (let dx = 0; dx < scale; dx++) {
              sum += rgba[4 * ((y * scale + dy) * high.width + x * scale + dx) + channel]!;
            }
          }
          const labelAlpha = channel === 3 ? 0 : (labelInk?.[y * width + x] ?? 0);
          pixels.data[4 * (y * width + x) + channel] = sum / (scale * scale) * (1 - labelAlpha / 255);
        }
      }
    }
    target.width = width;
    target.height = height;
    output.putImageData(pixels, 0, 0);
    sampled.value = true;
  }).catch(() => {
    if (active) sampled.value = false;
  }).finally(() => URL.revokeObjectURL(url));
});
</script>
<template><p v-if="result.error" role="status">{{result.error}}</p><template v-else><svg ref="artwork" v-show="!sampled" :aria-hidden="sampled || undefined" :viewBox="result.g!.viewBox.join(' ')" role="img" aria-label="E-Comp business rating glyph" :data-business-id="result.g!.businessId" :data-total-reviews="result.g!.stats?.total" :data-mean-rating="result.g!.stats?.mean"><title>{{result.g!.businessId}} · Five-level rating and price</title><defs><filter id="ecomp-soft" x="-50%" y="-50%" width="200%" height="200%" color-interpolation-filters="sRGB"><feGaussianBlur :stdDeviation="data.softness??0"/></filter></defs><rect width="100%" height="100%" :fill="data.background"/><g :filter="data.softness?'url(#ecomp-soft)':undefined"><g v-if="data.linkWidth" :stroke="data.borderColor" :stroke-width="data.linkWidth" :fill="data.borderColor"><line :x1="result.g!.priceLink.x" :x2="result.g!.priceLink.x" :y1="result.g!.priceLink.y1" :y2="result.g!.priceLink.y2"/><polygon v-if="result.g!.priceLink.arrow" :points="result.g!.priceLink.arrow" :fill="result.g!.starPresentation?.style.arrow.color" :stroke-width="result.g!.starPresentation?.style.arrow.width"/></g><g v-if="data.layout==='pie'" :stroke="data.borderColor" :stroke-width="data.strokeWidth"><template v-for="s in result.g!.sectors" :key="s.index"><circle v-if="s.full" :cx="data.center[0]" :cy="data.center[1]" :r="result.g!.radius" :fill="s.color" :data-ecomp-sector="s.index"/><path v-else :d="s.path" :fill="s.color" :data-ecomp-sector="s.index"/></template></g><g v-else-if="result.g!.starPresentation" :stroke="data.borderColor" :stroke-width="data.strokeWidth" fill="none">
 <line v-for="a in result.g!.starPresentation.axes" :key="a.index" :x1="a.from.x" :y1="a.from.y" :x2="a.end.x" :y2="a.end.y" :stroke-width="a.width" :data-ecomp-axis="a.index"/>
 <circle v-if="foregroundContour" v-bind="meanDisk" data-ecomp-mean-disk/>
 <line v-for="e in result.g!.starPresentation.edges" :key="'edge-'+e.index" :x1="e.from.x" :y1="e.from.y" :x2="e.to.x" :y2="e.to.y" :stroke-width="e.width" :data-ecomp-star-edge="e.index"/>
 <text v-for="a in result.g!.starPresentation.axes" :key="'text-'+a.index" :x="a.label.x" :y="a.label.y" :font-size="result.g!.starPresentation.style.labels.size" :font-family="result.g!.starPresentation.style.labels.font" font-style="italic" text-rendering="geometricPrecision" text-anchor="middle" :fill="data.borderColor" stroke="none" :data-ecomp-label="a.index">{{a.index+1}}</text>
</g><g v-else-if="data.layout==='star'" :stroke="data.borderColor" :stroke-width="data.strokeWidth" fill="none"><line v-for="a in result.g!.star!.axes" :key="a.index" :x1="data.center[0]" :y1="data.center[1]" :x2="a.end.x" :y2="a.end.y" :data-ecomp-axis="a.index"/><polygon :points="result.g!.star!.points" data-ecomp-star/><text v-for="a in (data.axisLabelSize?result.g!.star!.axes:[])" :key="a.index+10" :x="a.end.x+Math.cos(a.angle*Math.PI/180)*(data.axisLabelOffset??0)" :y="a.end.y+Math.sin(a.angle*Math.PI/180)*(data.axisLabelOffset??0)" :font-size="data.axisLabelSize" font-family="Times New Roman" font-style="italic" text-anchor="middle" dominant-baseline="middle" :fill="data.borderColor" stroke="none" :data-ecomp-label="a.index">{{a.index+1}}</text></g><g v-else><rect :x="data.plot[0]" :y="data.plot[1]" :width="data.plot[2]" :height="data.plot[3]" :fill="data.plotBackground"/><rect v-for="bar in result.g!.bars" :key="bar.index" :x="bar.x" :y="bar.y" :width="bar.width" :height="bar.height" :fill="bar.color" :stroke="data.background" :stroke-width="data.strokeWidth" :data-ecomp-bar="bar.index"/><line :x1="data.plot[0]+(data.barScale?.endInsets[0]??0)" :x2="data.plot[0]+data.plot[2]-(data.barScale?.endInsets[1]??0)" :y1="data.plot[1]+data.plot[3]+(data.barScale?.offset??data.markerHeight)" :y2="data.plot[1]+data.plot[3]+(data.barScale?.offset??data.markerHeight)" :stroke="data.barScale?.color??data.borderColor" :stroke-width="data.barScale?.stroke??data.strokeWidth"/><line v-for="x in [data.plot[0]+(data.barScale?.endInsets[0]??0),data.plot[0]+data.plot[2]-(data.barScale?.endInsets[1]??0)]" :key="x" :x1="x" :x2="x" :y1="data.plot[1]+data.plot[3]+(data.barScale?data.barScale.offset-data.barScale.tickHeight/2:data.markerHeight/2)" :y2="data.plot[1]+data.plot[3]+(data.barScale?data.barScale.offset+data.barScale.tickHeight/2:data.markerHeight*1.5)" :stroke="data.barScale?.color??data.borderColor" :stroke-width="data.barScale?.stroke??data.strokeWidth"/><line v-if="result.g!.marker" :x1="result.g!.marker.x" :x2="result.g!.marker.x" :y1="result.g!.marker.y-result.g!.marker.height/2" :y2="result.g!.marker.y+result.g!.marker.height/2" :stroke="data.barScale?.meanColor??data.borderColor" :stroke-width="data.markerWidth" data-ecomp-mean-marker/></g><circle v-if="data.layout!=='bars' && !foregroundContour" v-bind="meanDisk" data-ecomp-mean-disk/><g v-if="result.g!.starPresentation">
 <rect v-for="(cell,i) in result.g!.price" :key="i" :x="cell.x" :y="cell.y" :width="cell.width" :height="cell.height" :fill="cell.color" :data-ecomp-price="i"/>
 <rect :x="data.price[0]" :y="data.price[1]" :width="data.price[2]*4" :height="data.price[3]" fill="none" :stroke="result.g!.priceStrokeColor" :stroke-width="data.priceStrokeWidth"/>
 <line v-for="(width,i) in result.g!.starPresentation.style.priceDividers.widths" :key="i" :x1="result.g!.price[i+1]!.x" :x2="result.g!.price[i+1]!.x" :y1="data.price[1]" :y2="data.price[1]+data.price[3]" :stroke="result.g!.starPresentation.style.priceDividers.color" :stroke-width="width"/>
</g><template v-else><rect v-for="(cell,i) in result.g!.price" :key="i" :x="cell.x" :y="cell.y" :width="cell.width" :height="cell.height" :fill="cell.color" :stroke="result.g!.priceStrokeColor" :stroke-width="data.priceStrokeWidth" :data-ecomp-price="i"/></template></g>
    <rect v-if="result.g!.sourceSelection" data-ecomp-source-selection aria-hidden="true" fill="none"
      :x="result.g!.sourceSelection.box[0]" :y="result.g!.sourceSelection.box[1]"
      :width="result.g!.sourceSelection.box[2]" :height="result.g!.sourceSelection.box[3]"
      :stroke="result.g!.sourceSelection.color" :stroke-width="result.g!.sourceSelection.stroke"/>
  </svg>
  <canvas v-if="result.g!.sourceSelection || (data.inputKind==='display-proxy' && (data.barScale || result.g!.starPresentation))" v-show="sampled" ref="canvas" role="img"
    :aria-description="data.nativeLabelProfile && result.g!.starPresentation ? 'Radar rating axes for 1, 2, 3, 4 and 5 stars' : undefined"
    aria-label="E-Comp business rating glyph" data-ecomp-source-raster/>
  </template>
</template>
