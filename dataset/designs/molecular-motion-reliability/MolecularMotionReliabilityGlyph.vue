<script setup lang="ts">
import {ref, shallowRef, useId, watch} from 'vue';
import {motionReliabilityGeometry, type MolecularMotionData} from './molecular-motion-reliability';
const props=defineProps<{data:MolecularMotionData}>();
const model=shallowRef<ReturnType<typeof motionReliabilityGeometry>>();
const error=ref('');
const uid=useId();
const xy=(points:readonly (readonly [number,number])[])=>points.map(p=>p.join(',')).join(' ');
watch(()=>props.data,data=>{
  try {
    const next=motionReliabilityGeometry(data);
    model.value=JSON.parse(JSON.stringify(next)) as typeof next;
    error.value='';
  } catch(reason) {
    error.value=reason instanceof Error?reason.message:String(reason);
  }
},{deep:true,immediate:true});
</script>

<template>
  <svg v-if="model" :viewBox="'0 0 '+model.frame.join(' ')" style="overflow:hidden" role="img"
       aria-label="Molecular group motion reliability" :data-input-kind="model.inputKind" data-molecular-motion
       :data-fit-class="model.fitClass??'unknown'" :data-energy-class="model.energyClass??'unknown'">
    <defs v-for="(arrow,i) in model.arrows" :key="'def'+i">
      <clipPath :id="uid+'-shape-'+i"><polygon :points="xy(arrow.points)" /></clipPath>
      <linearGradient v-if="arrow.shades" :id="uid+'-fill-'+i" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop v-for="(stop,j) in arrow.shades" :key="j" :offset="stop.offset" :stop-color="stop.color" />
      </linearGradient>
    </defs>
    <rect :width="model.frame[0]" :height="model.frame[1]" fill="#ffffff" />
    <g data-molecular-motion-role="ribbon">
      <polyline :points="xy(model.ribbon.points)" fill="none" :stroke="model.ribbon.border"
        :stroke-width="model.ribbon.width+2*model.ribbon.borderWidth" stroke-linejoin="round" />
      <polyline :points="xy(model.ribbon.points)" fill="none" :stroke="model.ribbon.color"
        :stroke-width="model.ribbon.width" stroke-linejoin="round" />
    </g>
    <polyline v-for="(bar,i) in model.errorBars" :key="'bar'+i" :points="xy(bar.points)" fill="none"
      :stroke="bar.color" :stroke-width="bar.width" data-molecular-motion-role="fit-bar" />
    <g v-for="(arrow,i) in model.arrows" :key="'arrow'+i">
      <polygon :points="xy(arrow.points)" :fill="arrow.shades?'url(#'+uid+'-fill-'+i+')':arrow.fill"
        data-molecular-motion-role="arrow-body" />
      <g :clip-path="'url(#'+uid+'-shape-'+i+')'">
        <polyline v-for="(stripe,j) in arrow.stripes" :key="j" :points="xy(stripe.points)" fill="none"
          :stroke="stripe.color" :stroke-width="stripe.width" data-molecular-motion-role="reliability-stripe" />
      </g>
      <polyline :points="xy(arrow.points)" fill="none" :stroke="arrow.outline" :stroke-width="arrow.outlineWidth"
        stroke-linejoin="round" data-molecular-motion-role="arrow-edge" />
    </g>
  </svg>
  <p v-if="model?.fitAmbiguous" role="status">The paper leaves the 70% bin boundary ambiguous.</p>
  <p v-if="error" role="alert">{{ error }}</p>
</template>
