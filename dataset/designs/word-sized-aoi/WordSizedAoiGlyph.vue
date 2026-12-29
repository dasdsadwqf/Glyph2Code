<script setup lang="ts">
import { computed } from 'vue';
import { wordSizedAoiGeometry, type WordSizedAoiData } from './word-sized-aoi.ts';

defineOptions({ inheritAttrs: false });
const props = defineProps<{ data: WordSizedAoiData }>();

function snapshot(data: WordSizedAoiData) {
  const model = wordSizedAoiGeometry(data);
  const [left, top, width, height] = model.panel.box;
  const strokeWidth = model.panel.borderWidth;
  const border = { x:left+strokeWidth/2, y:top+strokeWidth/2, width:width-strokeWidth, height:height-strokeWidth };
  return { ...model, border, inputKind:data.inputKind, mode:data.mode, recordId:data.record?.id };
}

const result = computed<{ snapshot: ReturnType<typeof snapshot> | null; error: string }>(prior => {
  try {
    return { snapshot:snapshot(props.data), error:'' };
  } catch (cause) {
    return { snapshot:prior?.snapshot ?? null, error:cause instanceof Error ? cause.message : String(cause) };
  }
});
const view = computed(() => result.value.snapshot);
const rect = ([x,y,width,height]: readonly [number,number,number,number]) => ({x,y,width,height});
const title = (pair: {from:string;to:string;state:string;count:number|null}) =>
  `${pair.from} → ${pair.to} · ${pair.count ?? (pair.state==='observed' ? 'Visible in source, count unknown' : 'Unknown count')}`;
</script>

<template>
  <svg v-if="view" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Gaze transition glyph for areas of interest"
    :viewBox="'0 0 ' + view.frame.join(' ')" :data-input-kind="view.inputKind" :data-word-sized-aoi-mode="view.mode"
    :data-word-sized-aoi-record="view.recordId" overflow="hidden" v-bind="$attrs">
    <rect :width="view.frame[0]" :height="view.frame[1]" fill="#ffffff" />
    <rect v-if="view.contextRule" v-bind="rect(view.contextRule)" fill="#000000" data-aoi-source-context-rule />
    <g :transform="view.transform || undefined">
      <path v-for="link in view.links" :key="JSON.stringify([link.from,link.to])" :d="link.path" fill="none"
        :stroke="link.paint" :stroke-width="link.width" :stroke-dasharray="link.state==='unknown' ? '2 2' : undefined"
        :data-aoi-link-from="link.from" :data-aoi-link-to="link.to" :data-aoi-direction="link.side"
        :data-aoi-transition-state="link.state" :data-aoi-count="link.count ?? 'unknown'">
        <title>{{ title(link) }}</title>
      </path>
      <ellipse v-for="node in view.nodes" :key="node.id" :cx="node.center[0]" :cy="node.center[1]"
        :rx="node.radius[0]" :ry="node.radius[1]" :fill="node.color" :data-aoi-node="node.id">
        <title>{{ node.label }}</title>
      </ellipse>
      <rect v-for="cell in view.cells" :key="JSON.stringify([cell.from,cell.to])" v-bind="rect(cell.box)"
        :fill="cell.paint" :data-aoi-cell-from="cell.from" :data-aoi-cell-to="cell.to"
        :data-aoi-transition-state="cell.state" :data-aoi-count="cell.count ?? 'unknown'">
        <title>{{ title(cell) }}</title>
      </rect>
      <rect v-for="header in view.headers" :key="header.axis + header.id" v-bind="rect(header.box)"
        :fill="header.paint" :data-aoi-header="header.id" :data-aoi-axis="header.axis">
        <title>{{ header.label }}</title>
      </rect>
      <rect v-for="(rule, i) in view.rules" :key="i" v-bind="rect(rule)" fill="#000000" data-aoi-matrix-rule />
      <rect v-bind="view.border" fill="none" :stroke="view.panel.border" :stroke-width="view.panel.borderWidth"
        data-aoi-panel-border />
    </g>
  </svg>
  <p v-if="result.error" role="status" data-aoi-transition-error v-bind="view ? {} : $attrs">{{ result.error }}</p>
</template>
