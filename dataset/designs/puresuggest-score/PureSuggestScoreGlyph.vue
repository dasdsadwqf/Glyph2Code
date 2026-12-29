<script setup lang="ts">
import {computed,ref,shallowRef,useId,useTemplateRef,watch,watchPostEffect} from 'vue';
import {pureSuggestCitationArrow,pureSuggestScoreGeometry,type PureSuggestScoreData} from './puresuggest-score';

import {authorPublicationPlacement,authorPublicationRows,paintPureSuggestAuthorPublication} from './puresuggest-author-publication';

const props=withDefaults(defineProps<{data:PureSuggestScoreData;showScore?:boolean;showDetails?:boolean;showBadge?:boolean}>(),
  {showScore:true,showDetails:true,showBadge:true});
const id=useId();
const model=shallowRef<ReturnType<typeof pureSuggestScoreGeometry>>();
const error=ref('');
const storedSourceKey=ref<unknown>();
watch(()=>props.data,data=>{
  try {
    model.value=pureSuggestScoreGeometry(data);
    storedSourceKey.value=data.inputKind==='source' && data.kind==='author'
      ? (data.sourceEvidence as {caseKey?:unknown} | undefined)?.caseKey : undefined;
    error.value='';
  }
  catch(reason){error.value=reason instanceof Error?reason.message:String(reason);}
},{deep:true,immediate:true});

const printCanvas=useTemplateRef<HTMLCanvasElement>('printCanvas');
const publication=computed(() => {
  if (model.value?.kind !== 'author') return null;
  const placement=authorPublicationPlacement(storedSourceKey.value);
  if (!placement) return null;
  const rows=authorPublicationRows(placement,model.value.score,model.value.initials,model.value.counts);
  return rows ? {placement,rows} : null;
});
watchPostEffect(() => {
  if (!publication.value || !printCanvas.value || model.value?.kind !== 'author') return;
  paintPureSuggestAuthorPublication(printCanvas.value,publication.value.placement,publication.value.rows,{
    score:props.showScore,details:props.showDetails,recent:props.showBadge && model.value.recent === true,
  });
});

function chevron(radius:number,i:number,count:number){
  const y=(i-(count+1)/2)*radius*.44;
  return `${-.39*radius},${y+.18*radius} 0,${y-.18*radius} ${.39*radius},${y+.18*radius}`;
}
</script>

<template>
    <canvas v-if="publication && model?.kind === 'author'" ref="printCanvas"
    :width="publication.placement.sampling.outputSize[0]" :height="publication.placement.sampling.outputSize[1]"
    role="img" :aria-label="`Author contribution score, ${model.score ?? 'Unknown'}.`"
    data-puresuggest-author-publication data-puresuggest-score-kind="author" data-input-kind="source"
    :data-puresuggest-score="model.score ?? 'unknown'" />
  <svg v-else-if="model" :viewBox="model.viewBox.join(' ')" role="img" :aria-labelledby="`${id}-title`"
    :data-input-kind="model.inputKind" :data-puresuggest-score-kind="model.kind" :data-puresuggest-score="model.score ?? 'unknown'">
    <title :id="`${id}-title`">{{ model.kind === 'publication' ? 'Publication recommendation score' : 'Author contribution score' }}, {{ model.score ?? 'Unknown' }}.</title>
    <rect :width="model.viewBox[2]" :height="model.viewBox[3]" fill="#ffffff" />
    <g font-family="Arial, sans-serif" text-anchor="middle">
      <template v-if="model.kind==='publication'">
        <rect :x="model.display.body.box[0]" :y="model.display.body.box[1]" :width="model.display.body.box[2]" :height="model.display.body.box[3]"
          :fill="model.display.body.fill" :stroke="model.display.body.border" :stroke-width="model.display.body.borderWidth" data-puresuggest-body />
        <g v-if="showDetails" data-puresuggest-details>
          <path :d="pureSuggestCitationArrow(model.display.outgoingArrow,true)" :fill="model.display.outgoingText.color" data-puresuggest-directed="citing" />
          <path :d="pureSuggestCitationArrow(model.display.incomingArrow,false)" :fill="model.display.incomingText.color" data-puresuggest-directed="cited-by" />
          <text :x="model.display.outgoingText.at[0]" :y="model.display.outgoingText.at[1]" :font-size="model.display.outgoingText.size"
            :fill="model.display.outgoingText.color" data-puresuggest-citing>{{ model.record.citingSelected ?? '—' }}</text>
          <text :x="model.display.incomingText.at[0]" :y="model.display.incomingText.at[1]" :font-size="model.display.incomingText.size"
            :fill="model.display.incomingText.color" data-puresuggest-cited-by>{{ model.record.citedBySelected ?? '—' }}</text>
        </g>
        <g v-if="showBadge && model.chevrons>0" :transform="`translate(${model.display.boostBadge.center.join(' ')})`"
          :data-puresuggest-keywords="model.record.keywordMatches ?? 'unknown'">
          <circle :r="model.display.boostBadge.radius" :fill="model.display.boostBadge.fill" :stroke="model.display.boostBadge.border" />
          <polyline v-for="i in model.chevrons" :key="i" :points="chevron(model.display.boostBadge.radius,i,model.chevrons)"
            fill="none" :stroke="model.display.boostBadge.iconColor" :stroke-width="model.display.boostBadge.radius*.125" data-puresuggest-chevron />
        </g>
      </template>
      <template v-else>
        <circle :cx="model.display.disk.center[0]" :cy="model.display.disk.center[1]" :r="model.display.disk.radius" :fill="model.display.disk.color" data-puresuggest-body />
        <text :x="model.display.initialsText.at[0]" :y="model.display.initialsText.at[1]" :font-size="model.display.initialsText.size"
          :fill="model.display.initialsText.color" data-puresuggest-initials>{{ model.initials }}</text>
        <text v-if="showDetails" :x="model.display.statisticsText.at[0]" :y="model.display.statisticsText.at[1]"
          :font-size="model.display.statisticsText.size" :fill="model.display.statisticsText.color"
          :data-puresuggest-left-statistic="model.counts.left ?? 'unknown'" :data-puresuggest-left-meaning="model.counts.leftMeaning ?? 'unknown'"
          :data-puresuggest-selected="model.counts.selected ?? 'unknown'">{{ model.counts.left ?? '—' }} : {{ model.counts.selected ?? '—' }}</text>
        <g v-if="showBadge && model.recent && model.display.recentIcon" :transform="`translate(${model.display.recentIcon.center.join(' ')})`"
          :stroke="model.display.recentIcon.color" :stroke-width="model.display.recentIcon.radius*.18" fill="none" data-puresuggest-recent="true">
          <circle :r="model.display.recentIcon.radius*.78" />
          <path :d="`M 0 ${-model.display.recentIcon.radius*.47} V 0 L ${model.display.recentIcon.radius*.32} ${model.display.recentIcon.radius*.28}`" />
        </g>
      </template>
      <text v-if="showScore" :x="model.display.scoreText.at[0]" :y="model.display.scoreText.at[1]" :font-size="model.display.scoreText.size"
        :font-weight="model.display.scoreText.weight" :fill="model.display.scoreText.color" data-puresuggest-score-text>{{ model.score ?? '—' }}</text>
    </g>
  </svg>
  <p v-if="error" role="status" data-puresuggest-score-error>{{ error }}</p>
</template>
