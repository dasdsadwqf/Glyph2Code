<script setup lang="ts">
import {ref,shallowRef,watch} from 'vue';
import {lbsnAnonymizationGeometry,type LbsnAnonymizationInput} from './lbsn-anonymization';
const props=withDefaults(defineProps<{data:LbsnAnonymizationInput;showContext?:boolean}>(),{showContext:true});
const model=shallowRef<ReturnType<typeof lbsnAnonymizationGeometry>>();
const error=ref('');
const ellipse=(m:{center:readonly [number,number];radius:readonly [number,number]})=>({cx:m.center[0],cy:m.center[1],rx:m.radius[0],ry:m.radius[1]});
watch(()=>props.data,data=>{
  try {model.value=JSON.parse(JSON.stringify(lbsnAnonymizationGeometry(data)));error.value='';}
  catch(reason){error.value=reason instanceof Error?reason.message:String(reason);}
},{deep:true,immediate:true});
</script>

<template>
  <svg v-if="model" :viewBox="'0 0 '+model.frame.join(' ')" role="img" aria-label="Node degree before and after anonymization or location displacement"
    data-lbsn-anonymization :data-input-kind="model.inputKind" :data-lbsn-variant="model.variant"
    :data-lbsn-degree-change="model.change" :data-unknown-fields="model.unknown.join(',')" style="overflow:hidden">
    <rect :width="model.frame[0]" :height="model.frame[1]" :fill="model.background" />
    <g v-if="showContext" data-lbsn-role="underlay">
      <ellipse v-if="model.context.ellipse" v-bind="ellipse(model.context.ellipse)" :fill="model.context.ellipse.fill"
        :stroke="model.context.ellipse.stroke" :stroke-width="model.context.ellipse.width" />
      <line v-for="(s,i) in model.context.before" :key="i" :x1="s.from[0]" :y1="s.from[1]" :x2="s.to[0]" :y2="s.to[1]"
        :stroke="s.color" :stroke-width="s.width" />
    </g>
    <ellipse v-for="c in model.circles" :key="c.role" v-bind="ellipse(c)" :fill="c.fill" :stroke="c.stroke" :stroke-width="c.width"
      :data-lbsn-role="c.role" />
    <template v-if="model.star">
      <line v-for="r in model.rays" :key="'ray'+r.id" :x1="model.star.center[0]" :y1="model.star.center[1]" :x2="r.end[0]" :y2="r.end[1]"
        :stroke="model.star.lineColor" :stroke-width="model.star.lineWidth" data-lbsn-role="displacement-ray" :data-local-point="r.id" />
      <ellipse v-for="r in model.rays" :key="'point'+r.id" v-bind="ellipse({center:r.end,radius:r.radius})"
        :fill="model.star.originalColor" :stroke="model.star.lineColor" :stroke-width="model.star.pointStrokeWidth" data-lbsn-role="original-point" />
      <ellipse v-bind="ellipse({center:model.star.center,radius:model.star.centerRadius})" :fill="model.star.anonymizedColor"
        :stroke="model.star.lineColor" :stroke-width="model.star.pointStrokeWidth" data-lbsn-role="anonymized-point" />
    </template>
    <g v-if="showContext" data-lbsn-role="annotation">
      <line v-for="(s,i) in model.context.after" :key="i" :x1="s.from[0]" :y1="s.from[1]" :x2="s.to[0]" :y2="s.to[1]"
        :stroke="s.color" :stroke-width="s.width" />
      <text v-if="model.context.label" :x="model.context.label.at[0]" :y="model.context.label.at[1]" :font-size="model.context.label.size"
        font-family="Arial,sans-serif" fill="#111111">{{ model.context.label.text }}</text>
    </g>
  </svg>
  <p v-if="error" role="alert">{{ error }}</p>
</template>
