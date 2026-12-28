<script setup lang="ts">
import {computed, ref, shallowRef, useId, watch} from 'vue';
import {
  somnusTransformGeometry,
  type SomnusTransformData,
  type SomnusTransformGeometry,
} from './somnus-transform';

const props = withDefaults(defineProps<{
  data: SomnusTransformData;
  showCaption?: boolean;
  showArrow?: boolean;
  showTableNames?: boolean;
  captionBadgePublication?: {label: string; x: number; y: number; fontSize: number};
}>(), {showCaption: true, showArrow: true, showTableNames: true});

const uid = useId();
const model = shallowRef<SomnusTransformGeometry>();
const error = ref('');
const fontFamily = computed(() => model.value?.fontFamily === 'Helvetica' ? 'Helvetica, Arial, sans-serif' : undefined);
const publicationBadge = computed(() => {
  const badge = model.value?.caption.badge;
  const placement = props.captionBadgePublication;
  if (props.data.inputKind !== 'source' || !props.data.sourceEvidence || !badge || placement?.label !== badge.label) return;
  if (![placement.x, placement.y, placement.fontSize].every(Number.isFinite) ||
      placement.fontSize <= 0 || placement.fontSize > badge.radius * 2 ||
      Math.abs(placement.x - badge.center[0]) > badge.radius ||
      Math.abs(placement.y - badge.center[1]) > badge.radius) return;
  return placement;
});
const arrowTransform = computed(() => {
  const arrow = model.value?.arrow;
  if (!arrow) return undefined;
  const box = arrow.sourceBox;
  return box ? 'translate(' + box.x + ' ' + box.y + ') scale(' + box.width / 18 + ' ' + box.height / 18 + ')' :
    'translate(' + arrow.center.join(' ') + ') scale(' + arrow.radius + ')';
});
const plusTransform = computed(() => {
  const empty = model.value?.empty;
  if (!empty) return undefined;
  const center = empty.plus?.center ?? [empty.x + empty.width / 2, empty.y + empty.height / 2];
  return 'translate(' + center.join(' ') + ')';
});
const plusArm = computed(() => {
  const plus = model.value?.empty?.plus;
  return plus ? plus.size.map(size => (size - plus.stroke.width) / 2) : undefined;
});

watch(() => props.data, data => {
  try {
    model.value = somnusTransformGeometry(data);
    error.value = '';
  } catch (reason) {
    error.value = reason instanceof Error ? reason.message : String(reason);
  }
}, {deep: true, immediate: true});
</script>

<template>
  <svg v-if="model" role="img" :viewBox="model.viewBox.join(' ')"
    :aria-labelledby="uid + '-title'" :data-input-kind="model.inputKind" :data-somnus-operation="model.operation"
    :data-somnus-unclassified="model.unclassifiedRows ?? 'unknown'" font-family="Arial, sans-serif">
    <title :id="uid + '-title'">{{ model.caption.text }}</title>
    <rect :width="model.viewBox[2]" :height="model.viewBox[3]" :fill="model.background" />
    <rect v-for="(rule, index) in model.frameRules" :key="index" :data-somnus-frame-rule="rule.edge"
      :x="rule.x" :y="rule.y" :width="rule.width" :height="rule.height" :fill="rule.color" />
    <g v-if="model.empty" :data-somnus-empty="model.empty.kind">
      <slot name="empty-outline">
        <rect :x="model.empty.x" :y="model.empty.y" :width="model.empty.width" :height="model.empty.height"
          :stroke="model.empty.outline?.color ?? '#8a9193'" :stroke-width="model.empty.outline?.width ?? model.empty.height * .009"
          :stroke-dasharray="model.empty.outline?.dash ?? model.empty.height * .034"
          fill="none" />
      </slot>
      <g v-if="model.empty.kind !== 'delete'"
        :transform="plusTransform" :stroke="model.empty.plus?.stroke.color ?? '#e5e6e7'"
        :stroke-width="model.empty.plus?.stroke.width ?? (model.empty.kind === 'load' ? model.empty.height * .106 : 4.3)"
        stroke-linecap="round">
        <line :x1="plusArm ? -plusArm[0]! : model.empty.kind === 'load' ? -model.empty.width * .4 : -14.5"
          :x2="plusArm ? plusArm[0] : model.empty.kind === 'load' ? model.empty.width * .4 : 14.5" />
        <line :y1="plusArm ? -plusArm[1]! : model.empty.kind === 'load' ? -model.empty.height * .4 : -14.5"
          :y2="plusArm ? plusArm[1] : model.empty.kind === 'load' ? model.empty.height * .4 : 14.5" />
      </g>
    </g>
    <g v-for="(panel, panelIndex) in model.panels" :key="panelIndex"
      :data-somnus-table="panel.name" :data-somnus-table-role="panel.role"
      :data-somnus-hidden-rows="panel.hiddenRows" :data-somnus-hidden-columns="panel.hiddenColumns">
      <title>{{ panel.name }}</title>
      <template v-if="panel.rails">
        <rect v-for="(rail, index) in panel.rails" :key="index"
          :x="rail.x" :y="rail.y" :width="rail.width" :height="rail.height" :rx="rail.radius" :fill="rail.color" />
      </template>
      <rect v-else :x="panel.x" :y="panel.y + panel.cellHeight" :width="panel.width + panel.shadow.right"
        :height="panel.height - panel.cellHeight + panel.shadow.bottom"
        :fill="panel.shadow.color" :rx="panel.border.width" />
      <text v-if="showTableNames" :x="panel.x" :y="panel.titleBaseline" :font-size="panel.titleFontSize"
        fill="#101010" data-somnus-table-name>{{ panel.name }}</text>
      <g v-for="cell in panel.cells" :key="cell.row + ',' + cell.column"
        :data-somnus-row="cell.row" :data-somnus-column="cell.column" :data-somnus-unknown="cell.unknown">
        <rect :x="cell.x" :y="cell.y" :width="cell.width" :height="cell.height"
          :fill="cell.fill" :stroke="panel.border.color" :stroke-width="panel.border.width" />
        <svg v-if="cell.text" :x="cell.x" :y="cell.y" :width="cell.width" :height="cell.height" overflow="hidden">
          <text :font-size="panel.fontSize" :font-family="fontFamily"
            :x="cell.width / 2" :y="panel.cellBaselineOffset ?? cell.height / 2 + panel.fontSize * .34"
            :fill="panel.textColor" text-anchor="middle">{{ cell.text }}</text>
        </svg>
      </g>
      <rect v-for="(outline, index) in panel.outlines" :key="index"
        :x="outline.x" :y="outline.y" :width="outline.width" :height="outline.height"
        fill="none" stroke="#8aca89" :stroke-width="panel.cellHeight * .092" data-somnus-column-outline />
      <text v-for="(label, index) in panel.rowLabels" :key="index" :x="panel.x - panel.fontSize * .29"
        :y="label.y" :font-size="panel.fontSize" text-anchor="end" fill="#101010" data-somnus-row-label>{{ label.text }}</text>
      <g v-if="panel.sortColumn" :transform="'translate(' + panel.sortColumn.x + ' ' + panel.sortColumn.y + ')'"
        :font-size="panel.sortColumn.fontSize" fill="#ffffff" data-somnus-sort-column>
        <text>{{ panel.sortColumn.descending ? 'Z' : 'A' }}</text>
        <text :y="panel.sortColumn.fontSize * .86">{{ panel.sortColumn.descending ? 'A' : 'Z' }}</text>
        <text :x="panel.sortColumn.fontSize * .68" :y="panel.sortColumn.fontSize * .65">
          {{ panel.sortColumn.descending ? '↓' : '↑' }}
        </text>
      </g>
    </g>
    <polyline v-for="(connection, index) in model.connections" :key="index"
      :points="connection.map(point => point.join(',')).join(' ')" fill="none" stroke="#8a9193" stroke-width="1.5"
      stroke-dasharray="5.5 5.5" data-somnus-column-connection />
    <g v-if="showArrow" :fill="model.arrow.color" data-somnus-arrow
      :transform="arrowTransform">
      <rect :x="model.arrow.sourceBox ? '1.4445' : '-1'" :y="model.arrow.sourceBox ? '5.444375' : '-.45'"
        :width="model.arrow.sourceBox ? '.88875' : '.13'" :height="model.arrow.sourceBox ? '7.111' : '.9'" />
      <rect :x="model.arrow.sourceBox ? '3.222125' : '-.75'" :y="model.arrow.sourceBox ? '5.444375' : '-.45'"
        :width="model.arrow.sourceBox ? '1.777875' : '.17'" :height="model.arrow.sourceBox ? '7.111' : '.9'" />
      <path :d="model.arrow.sourceBox ? 'M16.5555 9 L7.66675 15.22225 V12.555375 H5.888875 V5.444375 H7.66675 V2.77775 Z'
        : 'M-.46,-.45 H-.24 V-.83 L1,0 -.24,.83 V.45 H-.46 Z'" />
    </g>
    <g v-if="showCaption && model.caption.badge" aria-hidden="true" data-somnus-caption-badge>
      <circle :cx="model.caption.badge.center[0]" :cy="model.caption.badge.center[1]"
        :r="model.caption.badge.radius" :fill="model.caption.badge.fill" />
      <text :x="publicationBadge?.x ?? model.caption.badge.center[0]"
        :y="publicationBadge?.y ?? model.caption.badge.textBaseline"
        :font-size="publicationBadge?.fontSize ?? model.caption.badge.fontSize"
        :text-anchor="publicationBadge ? 'start' : 'middle'"
        :font-family="publicationBadge ? 'Arial' : undefined"
        fill="#ffffff">{{ model.caption.badge.label }}</text>
    </g>
    <text v-if="showCaption" :x="model.caption.baseline[0]" :y="model.caption.baseline[1]"
      :font-size="model.caption.fontSize" :font-family="fontFamily"
      text-anchor="middle" fill="#101010" data-somnus-caption>{{ model.caption.text }}</text>
  </svg>
  <span v-if="error" role="alert" data-somnus-invalid>{{ error }}</span>
</template>
