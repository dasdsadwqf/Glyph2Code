<script setup lang="ts">
import {ref,shallowRef,useId,watch} from 'vue';
import {shortcutLensArcPath,shortcutLensBlocksGeometry,type ShortcutLensBlocksData} from './shortcutlens-blocks';

const props=withDefaults(defineProps<{data:ShortcutLensBlocksData;showIndicators?:boolean;showTokens?:boolean;showContext?:boolean}>(),
  {showIndicators:true,showTokens:true,showContext:true});
const id=useId();
const model=shallowRef<ReturnType<typeof shortcutLensBlocksGeometry>>();
const invalid=ref('');
watch(()=>props.data,data=>{
  try{model.value=shortcutLensBlocksGeometry(data);invalid.value='';}
  catch(reason){invalid.value=reason instanceof Error?reason.message:String(reason);}
},{deep:true,immediate:true});
</script>

<template>
  <svg v-if="model" :viewBox="model.viewBox.join(' ')" role="img" :aria-labelledby="`${id}-title`" :data-input-kind="model.inputKind"
    :data-shortcutlens-mode="model.kind" :data-shortcutlens-coverage="model.record.coverage ?? 'unknown'"
    :data-shortcutlens-productivity="model.record.productivity ?? 'unknown'">
    <title :id="`${id}-title`">{{model.kind==='statistics'?'Shortcut statistics glyph':'Shortcut matching template'}}, Coverage {{model.record.coverage ?? 'Unknown'}}, Yield {{model.record.productivity ?? 'Unknown'}}.</title>
    <rect :width="model.viewBox[2]" :height="model.viewBox[3]" fill="#ffffff" />
    <template v-if="model.kind==='statistics' && showIndicators">
      <ellipse v-if="model.display.diskRadii" :cx="model.display.diskCenter[0]" :cy="model.display.diskCenter[1]" :rx="model.display.diskRadii[0]"
        :ry="model.display.diskRadii[1]" :fill="model.display.diskColor" :data-shortcutlens-prediction="model.record.prediction ?? 'unknown'" />
      <path v-if="model.display.ringSweepDegrees && model.display.ringOuterRadius"
        :d="shortcutLensArcPath(model.display.center,model.display.ringInnerRadius,model.display.ringOuterRadius,model.display.ringStartDegrees,model.display.ringSweepDegrees)"
        :fill="model.display.ringColor" :data-shortcutlens-arc="model.display.ringSweepDegrees" />
    </template>
    <g v-if="model.kind==='template'" font-family="Arial, sans-serif" text-anchor="middle" fill="#000000">
      <template v-if="showTokens">
        <g v-for="(block,slot) in model.display.blocks" :key="slot" :data-shortcutlens-slot="slot" :data-shortcutlens-pos="model.record.slots?.[slot]?.pos ?? 'wildcard'">
          <rect :x="block.box[0]" :y="block.box[1]" :width="block.box[2]" :height="block.box[3]" :rx="block.cornerRadius"
            :fill="block.fill" :stroke="block.stroke" :stroke-width="block.strokeWidth" />
          <text v-if="block.label" :x="block.label.at[0]" :y="block.label.at[1]" :font-size="block.label.size">{{ model.record.slots?.[slot]?.word }}</text>
        </g>
        <g v-for="mark in model.display.aggregates" :key="mark.slot" :data-shortcutlens-aggregate="model.record.slots?.[mark.slot]?.aggregateCount">
          <polygon :points="mark.triangle.map(p=>p.join(',')).join(' ')" :fill="mark.color" />
          <text :x="mark.label.at[0]" :y="mark.label.at[1]" :font-size="mark.label.size">{{ model.record.slots?.[mark.slot]?.aggregateCount }}</text>
        </g>
        <circle v-if="model.display.radio" :cx="model.display.radio.center[0]" :cy="model.display.radio.center[1]" :r="model.display.radio.radius"
          :stroke="model.display.radio.stroke" :stroke-width="model.display.radio.strokeWidth" fill="#ffffff"
          :data-shortcutlens-selected="model.record.selected ?? 'unknown'" />
        <circle v-if="model.record.selected && model.display.radio" :cx="model.display.radio.center[0]" :cy="model.display.radio.center[1]"
          :r="model.display.radio.radius*.47" fill="#2f4554" />
      </template>
      <template v-if="showIndicators">
        <g v-for="(bar,kind) in model.display.bars" :key="kind" :data-shortcutlens-bar="kind">
          <rect :x="bar.box[0]" :y="bar.box[1]" :width="bar.box[2]" :height="bar.box[3]" :rx="bar.cornerRadius" :fill="bar.trackColor" />
          <rect v-if="bar.observedFillWidth" :x="bar.box[0]" :y="bar.box[1]" :width="bar.observedFillWidth" :height="bar.box[3]"
            :rx="bar.cornerRadius" :fill="bar.valueColor" />
          <text :x="bar.label.at[0]" :y="bar.label.at[1]" :font-size="bar.label.size">{{ kind==='productivity' ? model.record.productivity?.toFixed(2) ?? '—' : model.record.coverage ?? '—' }}</text>
        </g>
      </template>
    </g>
    <line v-for="(leader,index) in showContext ? model.display.leaders : []" :key="index" :x1="leader.from[0]" :y1="leader.from[1]" :x2="leader.to[0]" :y2="leader.to[1]"
      :stroke="leader.color" :stroke-width="leader.width" :stroke-dasharray="leader.dash.length ? leader.dash.join(' ') : undefined" data-shortcutlens-context />
  </svg>
  <p v-if="invalid" role="status" data-shortcutlens-error>{{ invalid }}</p>
</template>
