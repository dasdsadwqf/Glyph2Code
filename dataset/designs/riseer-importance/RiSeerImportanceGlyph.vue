<script setup lang="ts">
import {ref, shallowRef, useId, watch} from 'vue';
import {riSeerImportanceGeometry, type RiSeerImportanceData} from './riseer-importance';

const props = withDefaults(defineProps<{
  data: RiSeerImportanceData;
  showContributions?: boolean;
  showValues?: boolean;
  showContext?: boolean;
}>(), {showContributions:true, showValues:true, showContext:true});
const titleId = `${useId()}-title`;
const model = shallowRef<ReturnType<typeof riSeerImportanceGeometry>>();
const error = ref('');
const pointString = (points: readonly (readonly [number, number])[]) => points.map(point => point.join(',')).join(' ');

watch(() => props.data, data => {
  try {
    model.value = riSeerImportanceGeometry(data);
    error.value = '';
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
}, {immediate:true, deep:true});
</script>

<template>
  <svg v-if="model" :viewBox="`0 0 ${model.frame[0]} ${model.frame[1]}`" :aria-labelledby="titleId" role="img"
    :data-input-kind="model.inputKind" :data-riseer-stack-count="model.stacks.length">
    <title :id="titleId">Enterprise registration prediction and seven feature contributions</title>
    <rect :width="model.frame[0]" :height="model.frame[1]" fill="#ffffff" />
    <g v-for="stack in model.stacks" :key="stack.id" :data-riseer-stack="stack.id" :data-riseer-stack-kind="stack.kind"
      :data-riseer-prediction="stack.record.prediction ?? 'unknown'" :data-riseer-actual="stack.record.actual ?? 'unknown'">
      <title>{{stack.id}}, Prediction {{stack.record.prediction ?? 'Unknown'}}, Actual {{stack.record.actual ?? 'Unknown'}}</title>
      <template v-if="showContributions">
        <rect v-for="band in stack.display.bands" :key="band.feature" :x="band.x" :y="band.y" :width="band.width"
          :height="band.height" :fill="band.color" :data-riseer-contribution="band.feature" />
      </template>
      <template v-if="showValues">
        <polyline v-for="(line,index) in stack.display.lines" :key="index" :points="pointString(line.points)" fill="none"
          :stroke="line.stroke" :stroke-width="line.width" :stroke-dasharray="line.dash?.join(' ')"
          :data-riseer-value-line="line.kind" />
      </template>
    </g>
    <g v-if="showContext && model.context.length" data-riseer-context="true" aria-hidden="true">
      <component :is="path.closed ? 'polygon' : 'polyline'" v-for="(path,index) in model.context" :key="index"
        :points="pointString(path.points)" :fill="path.fill ?? 'none'" :stroke="path.stroke ?? 'none'" :stroke-width="path.width" />
    </g>
  </svg>
  <p v-if="error" role="status" data-riseer-error="true">{{error}}</p>
</template>
