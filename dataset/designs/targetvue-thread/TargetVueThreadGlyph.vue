<script setup lang="ts">
import {computed,ref,useId,watchPostEffect} from 'vue';import {targetThreadGeometry,type TargetThreadData} from './targetvue-thread';
const props=defineProps<{data:TargetThreadData}>(),id='target-thread-'+useId().replace(/[^a-z0-9]/gi,'');
const result=computed(()=>{try{return{g:targetThreadGeometry(props.data),error:''};}catch(e){return{g:null,error:e instanceof Error?e.message:String(e)};}});
const artwork = ref<SVGSVGElement>();
const canvas = ref<HTMLCanvasElement>();
const sampled = ref(false);
const sampleSource = computed(() => props.data.inputKind === 'display-proxy'
  && props.data.sourceSampleScale === 2);

watchPostEffect(cleanup => {
  const source = artwork.value;
  const output = canvas.value;
  const geometry = result.value.g;
  sampled.value = false;
  if (!source || !output || !geometry || !sampleSource.value) return;
  const [x, y, width, height] = geometry.viewBox;
  if (x !== 0 || y !== 0 || width !== props.data.frame[0] || height !== props.data.frame[1]
      || !Number.isInteger(width) || !Number.isInteger(height) || width > 512 || height > 512) return;

  const copy = source.cloneNode(true) as SVGSVGElement;
  copy.removeAttribute('style');
  copy.setAttribute('width', String(width * 2));
  copy.setAttribute('height', String(height * 2));
  const url = URL.createObjectURL(new Blob([new XMLSerializer().serializeToString(copy)], {type: 'image/svg+xml'}));
  const image = new Image();
  let active = true;
  cleanup(() => { active = false; });
  image.src = url;
  void image.decode().then(() => {
    if (!active) return;
    const high = document.createElement('canvas');
    high.width = width * 2;
    high.height = height * 2;
    const context = high.getContext('2d', {willReadFrequently: true});
    const target = output.getContext('2d');
    if (!context || !target) return;
    context.fillStyle = 'white';
    context.fillRect(0, 0, high.width, high.height);
    context.drawImage(image, 0, 0);
    const fine = context.getImageData(0, 0, high.width, high.height).data;
    const pixels = target.createImageData(width, height);
    const stride = 4 * high.width;
    for (let row = 0; row < height; row++) {
      for (let column = 0; column < width; column++) {
        const top = 2 * row * stride + 8 * column;
        const bottom = top + stride;
        const offset = 4 * (row * width + column);
        for (let c = 0; c < 3; c++) {
          pixels.data[offset + c] = Math.round((fine[top + c]! + fine[top + 4 + c]!
            + fine[bottom + c]! + fine[bottom + 4 + c]!) / 4);
        }
        pixels.data[offset + 3] = 255;
      }
    }
    output.width = width;
    output.height = height;
    target.putImageData(pixels, 0, 0);
    sampled.value = true;
  }).catch(() => {
    if (active) sampled.value = false;
  }).finally(() => URL.revokeObjectURL(url));
});
</script>
<template><p v-if="result.error" role="status">{{result.error}}</p><template v-else-if="result.g"><svg ref="artwork" v-show="!sampled" :aria-hidden="sampled||undefined" role="img" aria-label="TargetVue thread activity arc" :viewBox="result.g.viewBox.join(' ')" :data-thread-status="result.g.status" :data-thread-count="result.g.messageCount??'unknown'" :data-user-radius="result.g.userRadius" :data-user-anomaly-color="result.g.userColor??'unknown'"><defs><filter :id="id" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur :stdDeviation="data.softness"/></filter></defs><g :opacity="data.opacity" :filter="data.softness>0?`url(#${id})`:undefined"><circle :cx="data.center[0]" :cy="data.center[1]" :r="result.g.userRadius" :fill="result.g.userColor??'none'" :stroke="data.userOutlineColor" :stroke-width="data.userOutlineWidth" :stroke-dasharray="result.g.userColor===null?'3 3':undefined" data-thread-user/><path v-if="result.g.arc" :d="result.g.arc" fill="none" :stroke="data.timeColor" :stroke-width="data.timeWidth" stroke-linecap="round" :stroke-dasharray="result.g.arcKind==='unknown'?'3 3':undefined" data-thread-timeline/><circle v-if="result.g.point" :cx="result.g.point[0]" :cy="result.g.point[1]" :r="data.timeWidth/2" :fill="data.timeColor" data-thread-single-time/><polygon v-for="b in result.g.bands" :key="b.id" :points="b.polygon" :fill="b.color" :data-display-envelope="b.id"/><g v-for="t in result.g.threads" :key="t.id" :data-observed-thread="t.id" :data-thread-angle="t.angle" :data-thread-length="t.length" :data-thread-width="t.width"><line v-if="!t.zeroDuration" :x1="t.start[0]" :y1="t.start[1]" :x2="t.end[0]" :y2="t.end[1]" :stroke="t.color" :stroke-width="t.width"/><circle v-if="data.markers" :cx="t.start[0]" :cy="t.start[1]" :r="data.tailRadius" :fill="t.color"/><polygon v-if="t.arrow" :points="t.arrow" :fill="t.color"/></g></g></svg><canvas v-if="sampleSource" v-show="sampled" ref="canvas" role="img" aria-label="TargetVue thread activity arc" data-target-thread-source-raster/></template><p v-if="result.g?.status==='unknown'" role="note">Activity unknown. The dashed line marks only the shared time domain.</p><p v-else-if="result.g?.status==='empty'" role="note">Known absence of activity. Observation time arc omitted.</p><p v-if="result.g?.userColor===null" role="note">Unknown anomaly score, not classified as normal0.</p></template>
